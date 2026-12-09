import EndpointClass from "../../../BaseEndpoint";

class CreateStudentParents extends EndpointClass {
  type: string = "";
  studentId: string = "";
  fatherName: string = "";
  fatherMobileNumber: string = "";
  fatherJob: string = "";
  motherName: string = "";
  motherMobileNumber: string = "";
  motherJob: string = "";

  constructor() {
    super("/student", EndpointClass.METHODS.POST, true, []);
  }

  input(
    type: string,
    studentId: string,
    fatherName: string,
    fatherMobileNumber: string,
    fatherJob: string,
    motherName: string,
    motherMobileNumber: string,
    motherJob: string
  ) {
    this.type = type;
    this.studentId = studentId;
    this.fatherName = fatherName;
    this.fatherMobileNumber = fatherMobileNumber;
    this.fatherJob = fatherJob;
    this.motherName = motherName;
    this.motherMobileNumber = motherMobileNumber;
    this.motherJob = motherJob;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      t: this.type,
      sid: this.studentId,
      pfn: this.fatherName,
      pfm: this.fatherMobileNumber,
      pfj: this.fatherJob,
      pmn: this.motherName,
      pmm: this.motherMobileNumber,
      pmj: this.motherJob,
    };

    return data;
  }
}

export default CreateStudentParents;
