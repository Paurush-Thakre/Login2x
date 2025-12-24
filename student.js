
const TOKEN = "90934832|-31949265235872320|90957911";
const DB_NAME = "SCHOOL-DB";
const RELATION = "STUDENT-TABLE";
const BASE_URL = "http://api.login2explore.com:5577";


$.ajaxSetup({ async: false });

let currentRecNo = null;

window.onload = resetForm;


function resetForm() {
  currentRecNo = null;
  document.getElementById("studentForm").reset();

  disableFields();
  disableButtons();

  const roll = document.getElementById("rollNo");
  roll.disabled = false;
  roll.value = "";
  roll.focus(); 
}


function checkRollNo(event) {
  if (event) event.preventDefault();

  const rollNo = document.getElementById("rollNo").value.trim();
  if (rollNo === "") {
    alert("Please enter Roll No");
    return;
  }

  const request = createGET_BY_KEYRequest(
    TOKEN,
    DB_NAME,
    RELATION,
    JSON.stringify({ Roll_No: rollNo })
  );

  const result = executeCommandAtGivenBaseUrl(
    request,
    BASE_URL,
    "/api/irl"
  );

  document.getElementById("resetBtn").disabled = false;

 
  if (result.status === 400) {
    enableFields();

    document.getElementById("saveBtn").disabled = false;
    document.getElementById("updateBtn").disabled = true;

    document.getElementById("rollNo").disabled = false;
    document.getElementById("fullName").focus(); 
  }
  
  else {
    const dataObj = JSON.parse(result.data);

    currentRecNo = dataObj.rec_no; 

    fillForm(dataObj.record);
    enableFields();

    document.getElementById("rollNo").disabled = true;
    document.getElementById("saveBtn").disabled = true;
    document.getElementById("updateBtn").disabled = false;

    document.getElementById("fullName").focus(); 
  }
}


function saveData() {
  if (!validateForm()) return;

  const request = createPUTRequest(
    TOKEN,
    JSON.stringify(getFormData()),
    DB_NAME,
    RELATION
  );

  executeCommandAtGivenBaseUrl(request, BASE_URL, "/api/iml");

  alert("Record Saved Successfully");
  resetForm();
}


function updateData() {
  if (!validateForm()) return;

  if (currentRecNo === null) {
    alert("Record number not found");
    return;
  }

  const request = createUPDATERecordRequest(
    TOKEN,
    JSON.stringify(getFormData()),
    DB_NAME,
    RELATION,
    currentRecNo
  );

  executeCommandAtGivenBaseUrl(request, BASE_URL, "/api/iml");

  alert("Record Updated Successfully");
  resetForm();
}


function enableFields() {
  ["fullName", "class", "birthDate", "address", "enrollmentDate"].forEach(
    id => document.getElementById(id).disabled = false
  );
}

function disableFields() {
  ["fullName", "class", "birthDate", "address", "enrollmentDate"].forEach(
    id => document.getElementById(id).disabled = true
  );
}

function disableButtons() {
  ["saveBtn", "updateBtn", "resetBtn"].forEach(
    id => document.getElementById(id).disabled = true
  );
}

function fillForm(data) {
  document.getElementById("fullName").value = data.Full_Name || "";
  document.getElementById("class").value = data.Class || "";
  document.getElementById("birthDate").value = data.Birth_Date || "";
  document.getElementById("address").value = data.Address || "";
  document.getElementById("enrollmentDate").value = data.Enrollment_Date || "";
}

function getFormData() {
  return {
    Roll_No: document.getElementById("rollNo").value,
    Full_Name: document.getElementById("fullName").value,
    Class: document.getElementById("class").value,
    Birth_Date: document.getElementById("birthDate").value,
    Address: document.getElementById("address").value,
    Enrollment_Date: document.getElementById("enrollmentDate").value
  };
}

function validateForm() {
  const data = getFormData();
  for (let key in data) {
    if (data[key] === "") {
      alert("All fields are mandatory");
      return false;
    }
  }
  return true;
}
