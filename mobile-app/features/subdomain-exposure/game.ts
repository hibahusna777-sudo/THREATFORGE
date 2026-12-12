export type TrainingCommand = {
  command: string;
  objective: string;
  hint: string;
  output: string;
  lesson: string;
  objectiveUrdu: string;
  hintUrdu: string;
  outputUrdu: string;
  lessonUrdu: string;
};

export const SUBDOMAIN_EXPOSURE_COMMANDS: TrainingCommand[] = [
  {
    command: 'help',
    objective: 'Open the local command guide.',
    hint: 'Ask the training console what actions are available.',
    output: 'Available lesson actions: help, scope, discover, inspect, verify-owner, evidence, correlate, timeline, recommend, report.',
    lesson: 'This is a fixed training vocabulary, not a system shell.',
    objectiveUrdu: 'Local command guide kholen.',
    hintUrdu: 'Training console se poochain ke kon se actions available hain.',
    outputUrdu: 'Is lesson ke actions: help, scope, discover, inspect, verify-owner, evidence, correlate, timeline, recommend, report.',
    lessonUrdu: 'Yeh ek fixed training vocabulary hai, system shell nahi.',
  },
  {
    command: 'scope',
    objective: 'Confirm that this exercise uses fictional assets only.',
    hint: 'Set the exercise boundary before reviewing any asset.',
    output: 'Scope locked: NORTHSTAR TRAINING CASE / FICTIONAL .EXAMPLE DATA / OFFLINE.',
    lesson: 'Authorization and scope come before any security assessment.',
    objectiveUrdu: 'Tasdeeq karein ke ye exercise sirf fictional assets use karti hai.',
    hintUrdu: 'Kisi bhi asset ko review karne se pehle exercise ki boundary set karein.',
    outputUrdu: 'Scope lock: NORTHSTAR training case / fictional .EXAMPLE data / offline.',
    lessonUrdu: 'Authorization aur scope kisi bhi security assessment se pehle aate hain.',
  },
  {
    command: 'discover',
    objective: 'Review the preloaded fictional asset list.',
    hint: 'Request the sample asset inventory.',
    output: 'portal.northstar.example · staging.northstar.example · legacy.northstar.example',
    lesson: 'The names are static scenario data; no domain lookup was performed.',
    objectiveUrdu: 'Preloaded fictional asset list review karein.',
    hintUrdu: 'Sample asset inventory mangwain.',
    outputUrdu: 'Fictional assets: portal.northstar.example · staging.northstar.example · legacy.northstar.example',
    lessonUrdu: 'Ye naam static scenario data hain; koi domain lookup nahi ki gayi.',
  },
  {
    command: 'inspect',
    objective: 'Inspect the staging asset record.',
    hint: 'Open the short inspection action for the staging record.',
    output: 'staging.northstar.example · first seen 2030-04-12 · active service: YES.',
    lesson: 'A record can suggest an asset exists, but it does not prove compromise.',
    objectiveUrdu: 'Staging asset record inspect karein.',
    hintUrdu: 'Staging record ke liye short inspection action kholen.',
    outputUrdu: 'staging.northstar.example · pehli baar dekha: 2030-04-12 · active service: HAAN.',
    lessonUrdu: 'Record asset ke hone ka ishara de sakta hai, magar compromise proof nahi karta.',
  },
  {
    command: 'verify-owner',
    objective: 'Check the fictional ownership record.',
    hint: 'Verify who is listed as the owner.',
    output: 'Owner: UNKNOWN · Approval: NOT RECORDED.',
    lesson: 'Unknown ownership is a reason to review, not evidence of malicious activity.',
    objectiveUrdu: 'Fictional ownership record check karein.',
    hintUrdu: 'Tasdeeq karein ke owner ke tor par kis ka naam listed hai.',
    outputUrdu: 'Owner: MALUM NAHI · Approval: RECORD NAHI.',
    lessonUrdu: 'Unknown ownership review ki wajah hai, malicious activity ka saboot nahi.',
  },
  {
    command: 'evidence',
    objective: 'Collect the relevant training evidence.',
    hint: 'Open the evidence summary for this case.',
    output: 'Evidence saved: new record · active service · no owner listed · no approval record.',
    lesson: 'Keep observations tied to their source and preserve uncertainty.',
    objectiveUrdu: 'Munasib training evidence jama karein.',
    hintUrdu: 'Is case ka evidence summary kholen.',
    outputUrdu: 'Evidence save hui: naya record · active service · owner listed nahi · approval record nahi.',
    lessonUrdu: 'Har observation ko us ki source se jore rakhein aur uncertainty ko preserve karein.',
  },
  {
    command: 'correlate',
    objective: 'Compare the asset record with the deployment note.',
    hint: 'Link related records to see whether they support the same explanation.',
    output: 'Correlation: a staging deployment is mentioned; production use is not established.',
    lesson: 'Correlated clues strengthen a lead, but do not prove an attacker created it.',
    objectiveUrdu: 'Asset record ko deployment note ke saath compare karein.',
    hintUrdu: 'Related records ko link karein aur dekhein kya woh ek hi explanation ko support karte hain.',
    outputUrdu: 'Correlation: staging deployment ka zikr hai; production use confirm nahi.',
    lessonUrdu: 'Correlated clues lead ko mazboot banate hain, magar prove nahi karte ke attacker ne banaya.',
  },
  {
    command: 'timeline',
    objective: 'Review the synthetic event order.',
    hint: 'Ask for the case timeline.',
    output: '08:14 record observed → 08:19 deployment note updated → ownership review pending.',
    lesson: 'A timeline helps organize evidence; it does not establish cause by itself.',
    objectiveUrdu: 'Synthetic event order review karein.',
    hintUrdu: 'Case ki timeline mangwain.',
    outputUrdu: '08:14 record dekha gaya → 08:19 deployment note update hua → ownership review baqi hai.',
    lessonUrdu: 'Timeline evidence organize karne mein madad karti hai; khud-ba-khud cause establish nahi karti.',
  },
  {
    command: 'recommend',
    objective: 'Choose a proportionate, authorized next step.',
    hint: 'Recommend review with the documented asset owner.',
    output: 'Recommendation recorded: preserve evidence, verify ownership through the approved process, and review exposure.',
    lesson: 'Do not disable or probe an asset based only on incomplete ownership data.',
    objectiveUrdu: 'Munasib aur authorized next step chunein.',
    hintUrdu: 'Documented asset owner ke saath review ki recommendation dein.',
    outputUrdu: 'Recommendation record hui: evidence preserve karein, approved process se ownership verify karein, exposure review karein.',
    lessonUrdu: 'Sirf incomplete ownership data par asset ko disable ya probe na karein.',
  },
  {
    command: 'report',
    objective: 'Write the evidence-based case conclusion.',
    hint: 'Generate the final local training report.',
    output: 'REPORT: A fictional staging asset has incomplete ownership data. Review is warranted; compromise is not proven.',
    lesson: 'A strong report separates what is known, what is uncertain, and what should happen next.',
    objectiveUrdu: 'Evidence-based case conclusion likhein.',
    hintUrdu: 'Final local training report generate karein.',
    outputUrdu: 'REPORT: Fictional staging asset ki ownership details mukammal nahi. Review zaroori hai; compromise sabit nahi.',
    lessonUrdu: 'Acha report known, uncertain aur next step ko clear alag karta hai.',
  },
];

export type CommandResult = {
  accepted: boolean;
  output: string;
  lesson?: string;
};

export function submitTrainingCommand(
  index: number,
  input: string,
  language: 'en' | 'ur' = 'en'
): CommandResult {
  const step = SUBDOMAIN_EXPOSURE_COMMANDS[index];
  if (!step) {
    return {
      accepted: false,
      output: language === 'ur'
        ? 'Ye training sequence complete ho chuka hai. Dobara khelne ke liye lesson restart karein.'
        : 'This training sequence is already complete. Restart the lesson to play again.',
    };
  }

  if (input.trim().toLowerCase() !== step.command) {
    return {
      accepted: false,
      output: language === 'ur'
        ? 'Ye command is step ke liye accepted nahi hai. Koi system ya network action perform nahi hua.'
        : 'That command is not accepted for this step. No system or network action was performed.',
    };
  }

  return {
    accepted: true,
    output: language === 'ur' ? step.outputUrdu : step.output,
    lesson: language === 'ur' ? step.lessonUrdu : step.lesson,
  };
}
