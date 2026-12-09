import EndpointClass from "../../../BaseEndpoint";

class UpdateStudentPreviousQualification extends EndpointClass {
  type: string = "";
  studentId: string = "";
  schoolName: string = "";
  schoolAddress: string = "";
  Qualification: string = "";

  constructor(id: string) {
    super("/student/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
  }

  input(
    type: string,
    studentId: string,
    schoolName: string,
    schoolAddress: string,
    Qualification: string
  ) {
    this.type = type;
    this.studentId = studentId;
    this.schoolName = schoolName;
    this.schoolAddress = schoolAddress;
    this.Qualification = Qualification;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      t: this.type,
      sid: this.studentId,
      psn: this.schoolName,
      psa: this.schoolAddress,
      pq: this.Qualification,
    };

    return data;
  }
}

export default UpdateStudentPreviousQualification;
