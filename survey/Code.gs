/**
 * Unified ReSISTANCE — anonymous AMR awareness survey.
 * Add Survey.html in the Apps Script editor.
 * Run setupSurvey() once, then deploy as a web app (execute as you; access: anyone).
 * The spreadsheet ID is stored in Script Properties, not in this public repository.
 */
const RESPONSE_SHEET_NAME="Responses";
const RESPONSE_HEADERS=["Submitted at","Participant agreement","Age group","Participant category","Country","Prior AMR awareness","Antibiotic-use habits","Who should decide about antibiotics","Antibiotics and viral infections","What to do when feeling better","Perceived seriousness of AMR","Self-reported survey benefit","Food-AMR awareness","Household food-safety habits","Food-AMR behaviour-change pledge","Survey opened at","Participant submitted at","Time spent (seconds)"];

function setupSurvey(){
  const props=PropertiesService.getScriptProperties();
  let id=props.getProperty("SPREADSHEET_ID"),book;
  if(id) book=SpreadsheetApp.openById(id);
  else{book=SpreadsheetApp.create("Unified ReSISTANCE — Anonymous AMR Survey Responses");id=book.getId();props.setProperty("SPREADSHEET_ID",id)}
  let sheet=book.getSheetByName(RESPONSE_SHEET_NAME);
  if(!sheet) sheet=book.insertSheet(RESPONSE_SHEET_NAME);
  if(sheet.getLastRow()===0){sheet.appendRow(RESPONSE_HEADERS);sheet.setFrozenRows(1)}
  ensureResponseHeaders_(sheet);
  Logger.log("Response spreadsheet: "+book.getUrl());
  return book.getUrl();
}

function ensureResponseHeaders_(sheet){
  const lastCol=Math.max(sheet.getLastColumn(),1);
  const existing=sheet.getRange(1,1,1,lastCol).getValues()[0].map(v=>String(v||"").trim());
  RESPONSE_HEADERS.forEach(header=>{if(existing.indexOf(header)<0){const next=sheet.getLastColumn()+1;sheet.getRange(1,next).setValue(header);existing.push(header)}});
  sheet.getRange(1,1,1,sheet.getLastColumn()).setFontWeight("bold");
  sheet.setFrozenRows(1);
}

function doGet(e){
  const p=(e&&e.parameter)||{};
  if(p.action==="count"){
    const callback=String(p.callback||"");
    if(!/^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) return ContentService.createTextOutput("Invalid callback");
    return ContentService.createTextOutput(callback+"("+JSON.stringify({count:getSubmissionCount()})+");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return HtmlService.createHtmlOutputFromFile("Survey").setTitle("Anonymous AMR Awareness Survey | Unified ReSISTANCE").addMetaTag("viewport","width=device-width, initial-scale=1");
}
function getResponseSheet_(){
  const id=PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if(!id) throw new Error("Survey is not configured. Run setupSurvey() first.");
  const sheet=SpreadsheetApp.openById(id).getSheetByName(RESPONSE_SHEET_NAME);
  if(!sheet) throw new Error("Response sheet is missing. Run setupSurvey() again.");
  return sheet;
}
function getSubmissionCount(){return Math.max(0,getResponseSheet_().getLastRow()-1)}

function validTimingIso_(value){
  if(typeof value!=="string"||!value) return "";
  const date=new Date(value);
  return Number.isNaN(date.getTime())?"":date;
}

function submitResponse(data){
  if(!data||data.agreement!==true) throw new Error("Please confirm the participation statement.");
  const lists={
    ageGroup:["","Under 13","13–15","16–18","19–24","25–34","35–44","45+"],
    category:["","School student","College / university student","Teacher / Educator","Working professional","Other"],
    awareness:["Yes, and I understand what it means.","Yes, but I'm not sure what it means.","I've heard of antibiotic resistance, but not AMR.","No, I've never heard of it."],
    habits:["Follow the instructions given by the healthcare professional.","Stop taking them once I feel better.","Save leftover antibiotics for future use.","Share them with someone who has similar symptoms.","I have never been prescribed antibiotics."],
    decision:["A qualified healthcare professional.","A family member or friend.","Myself, based on my symptoms.","A pharmacist, without consulting a healthcare professional.","Social media or online advice."],
    virus:["Yes, antibiotics treat both bacterial and viral infections.","No, antibiotics work against bacteria, not viruses.","Yes, but only when the infection is severe.","I'm not sure."],
    finish:["Stop taking the antibiotics immediately.","Follow the prescribed instructions and contact the healthcare professional if I have concerns.","Save the remaining antibiotics for another illness.","Give the remaining antibiotics to someone else."],
    severity:["Very serious","Somewhat serious","Not very serious","Not serious at all","I don't know enough to judge"],
    benefit:["Yes, significantly.","Yes, somewhat.","No, my understanding remains the same.","I'm still unsure about AMR."],
    foodAwareness:["Yes","No","Not Sure"],
    kitchenHabit:["Always","Sometimes","Never","Vegetarian/Not Applicable"],
    foodPledge:["Yes, definitely","Maybe","No"]
  };
  Object.keys(lists).forEach(k=>{const v=String(data[k]||"");if(lists[k].indexOf(v)<0)throw new Error("Please check your answer for "+k+".")});
  const country=String(data.country||"").trim().slice(0,80);
  const lock=LockService.getScriptLock();lock.waitLock(15000);
  try{
    const sheet=getResponseSheet_();
    ensureResponseHeaders_(sheet);
    // Timing metadata is optional: missing or malformed values never reject a valid survey response.
    const openedAt=validTimingIso_(data.surveyOpenedAt);
    const participantSubmittedAt=validTimingIso_(data.surveySubmittedAt);
    const rawDuration=Number(data.timeSpentSeconds);
    const durationSeconds=Number.isFinite(rawDuration)&&rawDuration>=0?Math.min(86400,Math.round(rawDuration)):"";
    // Write by header name so existing spreadsheets keep their original column order.
    // Newly added columns may be appended after older columns by ensureResponseHeaders_.
    const rowValues={
      "Submitted at":new Date(),
      "Participant agreement":"Agreed",
      "Age group":data.ageGroup,
      "Participant category":data.category,
      "Country":country,
      "Prior AMR awareness":data.awareness,
      "Antibiotic-use habits":data.habits,
      "Who should decide about antibiotics":data.decision,
      "Antibiotics and viral infections":data.virus,
      "What to do when feeling better":data.finish,
      "Perceived seriousness of AMR":data.severity,
      "Self-reported survey benefit":data.benefit,
      "Food-AMR awareness":data.foodAwareness,
      "Household food-safety habits":data.kitchenHabit,
      "Food-AMR behaviour-change pledge":data.foodPledge,
      "Survey opened at":openedAt,
      "Participant submitted at":participantSubmittedAt,
      "Time spent (seconds)":durationSeconds
    };
    const headers=sheet.getRange(1,1,1,sheet.getLastColumn()).getValues()[0].map(v=>String(v||"").trim());
    const row=headers.map(header=>Object.prototype.hasOwnProperty.call(rowValues,header)?rowValues[header]:"");
    sheet.appendRow(row);
    return {success:true,count:Math.max(0,sheet.getLastRow()-1)};
  }finally{lock.releaseLock()}
}