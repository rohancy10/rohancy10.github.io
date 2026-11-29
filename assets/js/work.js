{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const CASES=[
{id:"saas-connector",tag:"Integrations",t:"A SaaS app the standard connector couldn't reach",hook:"An OAuth-only SCIM API, a vendor spec that skipped governance, and no effort estimate until authentication had been measured.",hit:["7","provisioning operations built and proven"],
sit:"User administration for a business SaaS platform was manual: invites in the vendor console, the SSO group and every app group added by hand. Nothing removed access when someone left, and none of it could be certified. The off-the-shelf SCIM connector could not authenticate to an OAuth-only API.",
saw:"The vendor's requirements assumed a simple hookup. They had no approval, segregation-of-duties, orphan or reconciliation design, left the SSO group out, and treated the cloud directory rather than HR as the source of truth.",
did:["Ran three requirements and access-model sessions, then handed the vendor a written list of corrections to their spec.","Wrote a five-step connectivity test plan, tried 16 candidate OAuth scopes, derived the vendor's scope naming rule and confirmed it with a working token.","Built a seven-operation REST connector: OAuth login, SCIM create, disable, enable, group add, group remove and delete.","Built a paginated collector that correlates on the reserved email address and shows each group's privilege level to reviewers.","Wrote a 30-page design with 17 recorded decisions, each statement labelled proven, built or proposed."],
call:"No estimate before measurement. And one role grants the app group and the SSO group together, so a leaver's SSO access can never outlive the account.",
res:["66 accounts, 32 groups and 120 memberships reconciled on the first collection","An admin group made visible that its name did not reveal","Access model, leaver approach and review control agreed with the application owner"],
stack:"SCIM 2.0 (RFC 7644 PatchOp), OAuth 2.0 client credentials, OpenID Connect discovery, REST/JSON, JsonPath, PL/SQL, PowerShell"},
{id:"rehire-safe-leavers",tag:"Lifecycle",t:"Leavers that are safe to rehire",hook:"A two-stage leaver for SaaS, and a 90-day assumption replaced with a measurement across 18,870 deleted accounts.",hit:["18,870","deleted accounts measured"],
sit:"The vendor asked for leavers to be removed entirely. Deleting on day one loses the rehire path; never deleting keeps paying for licence seats.",
saw:"Everyone assumed a fixed 90-day deletion lag. Measured, it was nothing like that: a median of 29 days, a mean of 121 and a maximum of 1,618.",
did:["Designed disable on day one (groups and SSO revoked) and delete on day thirty, which releases the seat.","Proved that a delete and re-create returns the same identifier with zero groups, so no access is silently restored on rehire.","Recommended a dedicated termination rule rather than editing the SOX-scoped ERP leaver rule.","Spotted that a new termination rule also acts on past leavers, so its first run must be previewed and confirmed with the owner."],
call:"Keep the new logic out of the audited rule, so it can be switched off and backed out without touching a SOX control.",
res:["A 30-day rehire window with nothing restored silently","First-run preview written into the change as a control","Day 1, day 30 and emergency-leaver test plan"],
stack:"Termination rules with staged filters and delays, SCIM PatchOp, Oracle SQL"},
{id:"org-restructure",tag:"Lifecycle",t:"Restructuring the company without breaking anyone's access",hook:"HR renamed a business unit, split 2 divisions into 6 and about 6 departments into 23, and wanted it live within days.",hit:["0","failures across 834 AD accounts"],
sit:"Nobody knew what the change would do inside the identity platform or in Active Directory. A first impact workbook rested on a wrong premise and overstated the volume.",
saw:"Searching for every reference to the attribute, rather than its current value, found what earlier passes missed: an automatic role keyed on the division name that would revoke an AD group without approval, and request forms that would silently disappear.",
did:["Traced how an HR change travels: HR feed, transformation, attribute rules and AD provisioning on a four-hourly cycle.","Rebuilt the role on division codes so a relabel no longer revokes access, and moved form visibility onto role membership.","On go-live day, reprocessed the run the circuit breaker had stopped, paused the schedule so HR could load a pilot first, then read back every AD account written."],
call:"Reprocess the stopped run rather than raise the breaker threshold. The breaker had done its job.",
res:["208 people kept an AD group they would have lost","171 people kept request forms they would have lost","571 identities updated on the HR go-live date","The method is now a team runbook"],
stack:"HR OData/REST feed, transformation SQL, LDAP, circuit breakers, Python"},
{id:"review-coverage",tag:"Governance and audit",t:"Access reviews that cover what they claim to",hook:"Seven certification types, runs of up to 49,313 items, and two gaps nobody had reported.",hit:["5,867","grants found that reviews couldn't see"],
sit:"I run the access certification programme: user, critical, admin account, service account, shared and supplier reviews on semi-annual and quarterly cycles.",
saw:"Four active privileged roles were missing from a critical review. And a disconnected SaaS application's reviews were fed from one site, so they could not see grants made in another.",
did:["Ran an out-of-cycle campaign for the missing privileged roles and answered the compliance questions that followed.","Compared both sites read-only and quantified the blind spot, with a recommendation to collect the second site.","Verified every open campaign's escalation timetable from the database.","Wrote a reviewer-coverage rule for items left without a usable reviewer."],
call:"Check owner and reviewer coverage before a campaign is generated, not after reviewers start asking whether an item is theirs.",
res:["User access runs of 36,530 and 49,313 items","483 critical roles under an owner-signed review agreement","Analysis used in documentation for the external auditor"],
stack:"Review definitions, reviewer coverage files, escalation schedules, Oracle SQL"},
{id:"audit-control",tag:"Governance and audit",t:"An audit control that explains its own evidence",hook:"Every privileged action on the platform must trace to an approved ticket each month. The rules for doing that lived only in my head.",hit:["77%","match on a blind backtest"],
sit:"60 to 120 admin events a month, reconciled row by row across two portals for a SOX IT general control.",
saw:"The ticket often sat somewhere non-obvious, such as the end of a web-service request name raised just after a jump-host login. None of the decision rules were written down.",
did:["Wrote the rules down for the first time, from three months of finished evidence files.","Built a tool that applies them: it fills only what it can prove, groups the rest into decisions, and colour-codes proven, confirm and decide.","Added a blind backtest that replays past months after every rule change.","Revised the control document after the external auditor raised an information-produced-by-entity point."],
call:"The tool may never guess. Unresolved means a person decides, and one month's answer is not a standing rule.",
res:["First run: 19 rows proven, the other 42 grouped into 28 decisions","Rules applied the same way every month","Teammates can run the control if I am away"],
stack:"Python, Oracle SQL (read-only), ITSM REST API, headless browser over SSO, Excel"},
{id:"patch-regression",tag:"Platform and incidents",t:"A patch regression caught before production",hook:"Two rehires processed together, and an account deletion that should have been cancelled quietly wasn't.",hit:["0 of 35","calls refused in production, so QA was the patch"],
sit:"A cumulative vendor patch had to be proven across every lifecycle process in QA before it could reach production.",
saw:"For both users, the first cancel call was refused in the same millisecond with HTTP 401, and failed calls were not written to the audit table, so the database showed nothing at all.",
did:["Wrote the impact analysis first: 28 provisioning connectors, 37 workflow decision nodes and 16 token-authenticated collectors in scope.","Refused to cancel the stuck requests by hand, so the evidence stayed intact.","Diffed QA and production workflows, analysed application-server logs, and traced the refusals to one-time rolling tokens failing under concurrent calls.","Wrote the vendor case myself: background first, facts only, untouched exports attached."],
call:"Hold the rollout. The daily identity run starts many lifecycle workflows at once, so production would have seen random failures.",
res:["Rollout held before any real user was affected","Rehired accounts protected from deletion","Reproducible evidence set kept for the vendor"],
stack:"Workflow engine, REST web-service nodes, token authentication, log analysis, Oracle SQL"},
{id:"integration-lockout",tag:"Platform and incidents",t:"When governance locked out its own integration",hook:"The inactivity process terminated a SaaS integration identity, and that killed the credential the platform needed to undo it.",hit:["Same day","restore, no secret rotation"],
sit:"Provisioning and collection for a SaaS application failed at the same moment with an unauthorised-credentials error.",
saw:"A circular dependency. The leaver rule had suspended the integration user in the app, which invalidated the SCIM secret bound to it, and a rehire would not re-enable it. The cause: inactivity required an empty or 90-day-old AD logon and Entra sign-in, but this account never logs on to AD and Entra only records interactive sign-ins, so API traffic never counted.",
did:["Restored the account directly as an application admin and re-tested the connector without regenerating the secret.","Read the scheduled workflow and role logic to find why it qualified, and by how much: one day.","Wrote up the pattern for every non-interactive identity that signs in only through the cloud directory."],
call:"Treat it as a design flaw for every integration and supplier identity, not a one-off incident.",
res:["Service restored the same day","The trap is checked in every later SaaS design"],
stack:"Inactivity rules, Entra ID sign-in activity (Microsoft Graph), AD lastLogonTimestamp, SCIM credentials"},
{id:"silent-leavers",tag:"Platform and incidents",t:"Leavers that quietly didn't leave",hook:"Two silent failure modes in the leaver process, and an accepted root cause that the data disproved.",hit:["24 of 29","deletes recovered with the audit trail kept"],
sit:"Cloud mailbox disables failed with a content-free error and sat pending with no retry. Separately, a monthly ERP delete batch failed 24 of 29.",
saw:"Earlier incidents blamed a shared log-file collision, but the same collision appeared in 155 of 3,193 successful runs, so it was a symptom. The ERP failures all landed inside 13 seconds: a lock held by a background job, so the class was transient.",
did:["Read the real error from the fulfilment history and set the failures against a 1.66% connector baseline.","Showed that failures at the first mailbox write never self-heal while later ones do, and re-ran the affected leavers safely.","For the ERP batch, re-queued rather than cancelled, then had a detect, re-queue and verify script built with a row-count check before commit."],
call:"Re-queue, don't cancel, so the original audit trail survives. And detect on response code and message, never on state, because the state field was inconsistent across identical failures.",
res:["Shared log collision disproved as the root cause","Both patterns written into the team playbook"],
stack:"PowerShell provisioning scripts, Exchange Online, ERP user-master locking, Oracle SQL over XML payloads"},
{id:"three-layer-outage",tag:"Platform and incidents",t:"An outage three layers deep",hook:"HTTP 504 for every user with the CPU pinned, then a second wave after the first fix.",hit:["3","layers traced to root cause"],
sit:"The production identity web application returned 504 to all users with the application server CPU at 95 to 100%.",
saw:"A monitoring configuration change days earlier, loaded only at the weekend patch reboot, made the syslog forwarder hit a port SELinux did not allow, and every denial fed a troubleshooting daemon in a loop. The second wave had a different signature: load rising with the CPU 96% idle, so threads were blocked rather than busy, on a group-nesting job that had queued during the outage.",
did:["Fixed it with SELinux still enforcing: labelled the port, restarted the forwarder and verified no new denials.","Stopped the queued derived-data job for an off-hours re-run.","Added a post-outage check for queued jobs to the recovery steps."],
call:"Never fix it by switching SELinux off.",
res:["The fix survived later patching","Fleet-wide port label recommended to the hosting partner","Capacity risk flagged: a 23.4 GB heap on a 32 GB VM"],
stack:"Red Hat Linux, SELinux (semanage, ausearch), rsyslog, Azure Monitor Agent, load-average analysis"},
{id:"unlogged-request",tag:"Integrations",t:"Seeing the request the platform never logs",hook:"An error that pointed at content types, a 60.2-second stall, and a cause found by pretending to be the API.",hit:["60.2 s","stall explained by one empty header"],
sit:"A new SaaS collector failed after exactly 60.2 seconds with a content-type error. Separately, TLS trust failed after a patch even though the operating-system trust store was correct.",
saw:"The platform never logs the request it builds. And the collection agent and the provisioning engine each trust only their own keystore, generated from the platform's certificate list, not the OS store.",
did:["Ruled out network path, TLS, stored configuration, response framing and bot detection one at a time, with evidence for each.","Pointed the collector at a local HTTP listener and read the real request: an Authorization header saying Bearer with nothing after it.","For TLS, identified the failing component from the exact error wording, rebuilt the right keystore and wrote a certificate-trust runbook."],
call:"Never dismiss a configuration difference between a working object and a failing one.",
res:["First collection ran the same day","Token generation made mandatory after every import","Keystore refresh now a step in every patch change"],
stack:"HTTP and OAuth bearer debugging, Python listener, Java keystores, PKIX, openssl"}
];

const TAGS=["All","Lifecycle","Integrations","Governance and audit","Platform and incidents"];
const chips=document.getElementById("chips"),list=document.getElementById("cases");
chips.innerHTML=TAGS.map(t=>`<button type="button" aria-pressed="${t==="All"}" data-t="${esc(t)}">${esc(t)}</button>`).join("");
list.innerHTML=CASES.map((c,i)=>`<details class="case" id="${c.id}" data-t="${esc(c.tag)}"${i===0?" open":""}><summary><div><span class="tag">${esc(c.tag)}</span><h3>${esc(c.t)}</h3><p>${esc(c.hook)}</p></div><div class="hit">${esc(c.hit[0])}<small>${esc(c.hit[1])}</small></div><span class="tog" aria-hidden="true">+</span></summary><div class="file"><div class="trouble"><h4>The situation</h4><p>${esc(c.sit)}</p></div><div><h4>What I noticed</h4><p>${esc(c.saw)}</p></div><div><h4>What I did</h4><ul>${c.did.map(d=>`<li>${esc(d)}</li>`).join("")}</ul></div><div><h4>Result</h4><ul>${c.res.map(d=>`<li>${esc(d)}</li>`).join("")}</ul></div><div class="call"><h4>The call I made</h4><p>${esc(c.call)}</p></div><p class="stack">Stack: ${esc(c.stack)}</p></div></details>`).join("");
chips.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;for(const x of chips.children)x.setAttribute("aria-pressed",x===b);for(const d of list.children)d.hidden=!(b.dataset.t==="All"||d.dataset.t===b.dataset.t)});

document.getElementById("toc").innerHTML=CASES.map(c=>`<li><a href="#${c.id}">${esc(c.t)}</a></li>`).join("");
const openHash=()=>{const id=location.hash.slice(1);const d=id&&document.getElementById(id);if(d&&d.tagName==="DETAILS"){for(const x of list.children)x.hidden=false;d.open=true;d.scrollIntoView()}};
openHash();window.addEventListener("hashchange",openHash);
list.addEventListener("toggle",e=>{},true);
}
