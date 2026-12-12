'use strict';
const caseVisuals = {
  hypothesis: {
    nodes:[
      [0,1,'Hypothesis','Next.js form','Turn a broad proposal into a question the system can evaluate. An optional year cutoff limits the search period.','Claim · context · optional cutoff'],
      [1,0,'Literature search','OpenAlex + Semantic Scholar','Retrieve related records, merge duplicates, and preserve each record’s source and the retrieval status.','Paper IDs · source · retrieval status'],
      [1,2,'Specialist checks','LangGraph','Evaluate novelty, evidence, feasibility and impact separately so a strong score in one dimension cannot hide a weak one elsewhere.','Dimension · score · rationale'],
      [2,0,'Scorecard','Aggregation','Combine the specialist outputs while retaining the component values and warnings.','Component scores · warnings'],
      [2,2,'Ranked variants','Tradeoff review','Compare the original with rewritten versions and expose the tradeoffs rather than making a research decision for the user.','Candidate · comparative scores · next step']
    ],
    edges:[[0,1],[0,2],[1,2],[2,3],[3,4]],
    title:'Pick a research priority',
    intro:'The same rooftop-solar idea leads to different experiments depending on the constraint you care about.',
    kind:'Illustrative research choices · no model call',
    type:'research', choices:[
      ['Test it sooner','Compare two schools','Track peak grid draw in comparable weather at one school that shifts cooling and one that does not. You can test this sooner, but the result may not generalize.'],
      ['Reduce confounding','Compare matched schools','Match more schools by climate, solar capacity and use. This is harder to run, but the comparison does a better job separating the scheduling change from other differences.'],
      ['Check prior evidence','Read before choosing','Check whether retrieved papers actually examine school cooling, peak demand and a comparable baseline. Similar titles or an aggregate score do not settle that question.']
    ]
  },
  'agent-trace': {
    nodes:[
      [0,0,'Bundled runs','Benchmark fixtures','Start with supplied benchmark reports where the comparison inputs are already known.','Run metadata · benchmark scores'],
      [0,2,'Local import','ARGUS JSON','Read a compatible file in the browser. The public build does not upload the file or persist it in a shared workspace.','Run record · local file'],
      [1,1,'Validate & map','React / TypeScript','Check the input shape and map recorded events into a common trace representation.','Tasks · actors · event links'],
      [2,0,'Timeline','Event playback','Scrub through recorded actions and inspect what was observed for the selected event. This does not execute any agent.','Event · elapsed time · observed evidence'],
      [2,2,'Run audit','Limits and checks','Review recorded usage and result checks. Missing values are not silently converted to zero.','Token usage · limits · status']
    ],
    edges:[[0,2],[1,2],[2,3],[2,4]],
    title:'Inspect a recorded run',
    intro:'Follow the planner, solver and verifier in order. Each stage shows what the trace can and cannot tell you.',
    kind:'Illustrative trace · sequence only, not elapsed time',
    type:'trace', choices:[
      ['Planner','Chose the next step','The plan appears as a recorded event. It shows what the run requested next, not whether the plan was effective.','Observed plan','No independent measure of plan quality'],
      ['Solver','Produced a candidate answer','A recorded task result explains where the answer came from. Token use is available only for calls whose usage was recorded.','Candidate result','Missing usage stays unknown'],
      ['Verifier','Checked the result format','A passing check shows the result met the recorded contract. It does not certify that every answer is correct.','Recorded contract check','Correctness outside the check']
    ]
  },
  metrictrace: {
    nodes:[
      [0,0,'Data snapshots','Parquet objects','Keep bounded copies of the reporting data so a later query can reproduce the same inputs.','Snapshot ID · content manifest'],
      [0,2,'Metric definitions','Versioned SQL','Keep the original and revised rules separate from the snapshots they will be run against.','Definition ID · SQL text'],
      [1,1,'Replay engine','FastAPI + DuckDB','The worker crosses both SQL versions with both snapshots using a read-only execution fence.','Replay ID · snapshot and definition pairs'],
      [2,0,'Four results','Execution records','Each cell preserves its result and status. Failed or cancelled cells are not counted as zero.','Cell result · status · input references'],
      [2,2,'Attribution','Reconciled comparison','After all four cells succeed, separate the data change, definition change and interaction.','Data effect · definition effect · interaction']
    ],
    edges:[[0,2],[1,2],[2,3],[3,4]],
    title:'Replay the ₹6 lakh drop',
    intro:'Pick a cell to see what happens when only the data, only the definition, or both change.',
    kind:'Synthetic demo fixture · exact example values',
    type:'metric', choices:[
      ['₹24.0L','Original report','Original data + original definition gives the baseline. Keep it fixed when measuring the other three results.',24],
      ['₹21.0L','Definition change only','On the original data, switching to the revised definition lowers the total by ₹3 lakh.',21],
      ['₹22.2L','Data correction only','Under the original definition, correcting the data lowers the total by ₹1.8 lakh.',22.2],
      ['₹18.0L','Both changes','Both changes lower the report by ₹6 lakh. The remaining ₹1.2 lakh is the interaction after accounting for the two isolated effects.',18]
    ],
    start:3
  },
  'base64-ops': {
    nodes:[
      [0,1,'Failed run','Actions evidence','Begin with bounded, redacted build evidence and identify the exact commit that failed.','Run ID · log excerpt · failed commit'],
      [1,0,'Failed revision','Source at failed SHA','Check the workflow and file layout as they existed when the build failed.','Workflow path · expected manifest'],
      [1,2,'Current branch','Source at HEAD','Read the same path at the current revision. The team may already have fixed it.','HEAD revision · current workflow'],
      [2,0,'Candidate review','Policy + approval','If the issue persists, review the smallest candidate diff and bind approval to the exact revision and diff.','Diff · validation result · approval scope'],
      [2,2,'Draft delivery','GitHub draft PR','A draft can follow exact approval. Delivery and full CI success are distinct outcomes.','Draft reference · delivery record']
    ],
    edges:[[0,1],[0,2],[1,3],[2,3],[3,4]],
    title:'Should this failed build get a patch?',
    intro:'The failed run expected ./server/package.json. Change what the current branch contains and watch the decision change.',
    kind:'Synthetic CI incident · no GitHub writes',
    type:'ci', choices:[
      ['Still broken','Review a narrow candidate','The current workflow still points to ./server even though the manifest is in ./client. A suggested change requires an exact human review.','./server',true],
      ['Already fixed','Do not open a duplicate','The failure is valid historical evidence, but HEAD already points to ./client. There is no candidate change to approve.','./client',false]
    ]
  },
  nanopass: {
    nodes:[
      [0,1,'Source','NanoPass C','Read an example program into the C++20 compiler. The syntax is a small teaching language, not full C or C++.','Source text · optimization level'],
      [1,0,'Typed syntax','Lexer + parser','Track source structure, resolve names and check types before lowering.','Typed AST · source locations'],
      [1,2,'Intermediate forms','CoreIR → ANF → CFG → SSA','Break code into operations and blocks, then give each assigned value a single definition.','Blocks · values · φ nodes'],
      [2,0,'Optimizer','Explicit passes','Transform the intermediate representation and keep applied or missed pass remarks.','Pass name · changed values · remarks'],
      [2,2,'Verify & run','Bounded interpreter','Compare behavior across representations and optimization levels. Local LLVM tooling is separate from the hosted interpreter.','Output · return value · consistency checks']
    ],
    edges:[[0,1],[1,2],[2,3],[2,4],[3,4]],
    title:'Follow one expression through the compiler',
    intro:'Switch representations and watch the structure change while the example still returns 20.',
    kind:'Annotated example · simplified IR, not live compiler output',
    type:'code', choices:[
      ['Source','Write the expression','The programmer’s intention is easiest to see here: add 2 and 3, then multiply by 4.','int main() {\n  int x = 2 + 3;\n  return x * 4;\n}'],
      ['SSA','Name each value once','The instructions now have distinct value names; the multiply refers to exactly one definition of its input.','entry:\n  %x1 = add 2, 3\n  %r1 = mul %x1, 4\n  ret %r1'],
      ['Folded IR','Compute constants in advance','Because all operands in this small example are known, the arithmetic can be folded to the same return value.','entry:\n  ret 20']
    ]
  },
  trustlens: {
    nodes:[
      [0,0,'Source documents','Workspace intake','Deduplicate identical content within a workspace and preserve each source’s label and boundaries.','Source ID · content hash · authority label'],
      [0,2,'Question','Verify workspace','The question determines which checks the planner needs. The workspace limits which records are eligible.','Question · workspace scope'],
      [1,0,'Passage index','Keyword + vector','Retrieve relevant paragraphs and table ranges without replacing the original source text.','Passage · location · source'],
      [1,2,'Claim checks','Specialist checks','Evaluate date and numeric claims separately from textual support to surface disagreements.','Claim · relationship · uncertainty'],
      [2,1,'Evidence review','Structured answer','Present claims with supporting or conflicting passages, and leave questions without evidence unresolved.','Claim · excerpts · unresolved items']
    ],
    edges:[[0,2],[1,3],[2,3],[3,4]],
    title:'Make the conflicting launch dates visible',
    intro:'Select the source or gap. Notice how much the exact excerpt changes what you can responsibly say.',
    kind:'Synthetic document excerpts · no live upload',
    type:'evidence', choices:[
      ['Approval','Supported by the approved record','The approval assigns a launch date of 22 February 2027 and a budget of USD 95,000.','“The Release Council approved the Atlas public launch for February 22, 2027. The approved Atlas launch budget is USD 95,000.”','Approved launch record'],
      ['Working draft','Conflicting figures in a working document','The working draft says 15 February and USD 120,000. Show that conflict explicitly rather than blending the two documents into a single date.','“Working plan: target launch February 15, 2027. Estimated budget USD 120,000.”','Working schedule'],
      ['What’s missing?','One question stays unresolved','The documents do not show whether the launch actually happened. A later status record would be needed to establish that.','No actual launch confirmation was supplied.','Evidence gap']
    ]
  }
};
