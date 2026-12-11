// ENT Department app. The program's code lives in the private Drive folder below, so updates need no re-paste.
var CODE_FOLDER = '1Tn4l6cMphKT1WDMlKo0ngnpSjNb9B4JP';
function code_(name) {
  var c = CacheService.getScriptCache(), v = c.get('code_' + name);
  if (v) return v;
  var it = DriveApp.getFolderById(CODE_FOLDER).getFilesByName(name), f = null, x;
  while (it.hasNext()) { x = it.next(); if (!f || x.getLastUpdated() > f.getLastUpdated()) f = x; }
  v = f.getBlob().getDataAsString();
  if (v.length < 90000) c.put('code_' + name, v, 300);
  return v;
}
function WEB_HTML_() { return code_('web.html').replace('%%URL%%', ScriptApp.getService().getUrl()); }
(0, eval)(code_('server.js'));
function setup() { return ENT.setup(); }
function doGet(e) { return ENT.doGet(e); }
function doPost(e) { return ENT.doPost(e); }
function rpc(body) { return ENT.rpc(body); }
function rollover() { return ENT.rollover(); }
function scopes_() { SpreadsheetApp.openById(''); DriveApp.createFile('', ''); ScriptApp.newTrigger(''); HtmlService.createHtmlOutput(''); LockService.getScriptLock(); }
