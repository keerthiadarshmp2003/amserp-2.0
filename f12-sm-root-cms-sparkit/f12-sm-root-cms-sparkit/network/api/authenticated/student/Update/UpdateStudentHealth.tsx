import EndpointClass from "../../../BaseEndpoint";

class UpdateStudentHealth extends EndpointClass {
  type: string = "";
  studentId: string = "";
  complexion: string = "";
  weight: string = "";
  height: string = "";
  markOfIdentity: string = "";
  clinicalHistory: string = "";
  allergicHistory: string = "";
  contactName: string = "";
  contactNumber: string = "";

  constructor(id: string) {
    super("/student/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
  }

  input(
    type: string,
    studentId: string,
    complexion: string,
    weight: string,
    height: string,
    markOfIdentity: string,
    clinicalHistory: string,
    allergicHistory: string,
    contactName: string,
    contactNumber: string
  ) {
    this.type = type;
    this.studentId = studentId;
    this.complexion = complexion;
    this.weight = weight;
    this.height = height;
    this.markOfIdentity = markOfIdentity;
    this.clinicalHistory = clinicalHistory;
    this.allergicHistory = allergicHistory;
    this.contactName = contactName;
    this.contactNumber = contactNumber;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      t: this.type,
      sid: this.studentId,
      hdc: this.complexion,
      hw: this.weight,
      hh: this.height,
      hm: this.markOfIdentity,
      hch: this.clinicalHistory,
      hah: this.allergicHistory,
      hen: this.contactName,
      hec: this.contactNumber,
    };

    return data;
  }
}

export default UpdateStudentHealth;
