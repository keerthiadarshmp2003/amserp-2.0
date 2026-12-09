import EndpointClass from "../../../BaseEndpoint";

class UpdateStudentGuardian extends EndpointClass {
  type: string = "";
  studentId: string = "";
  name: string = "";
  relation: string = "";
  education: string = "";
  occupation: string = "";
  income: string = "";
  address: string = "";
  city: string = "";
  country: string = "";
  state: string = "";
  phoneNumber: string = "";
  mobileNumber: string = "";
  email: string = "";

  constructor(id: string) {
    super("/student/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
  }

  input(
    type: string,
    studentId: string,
    name: string,
    relation: string,
    education: string,
    occupation: string,
    income: string,
    address: string,
    city: string,
    country: string,
    state: string,
    phoneNumber: string,
    mobileNumber: string,
    email: string
  ) {
    this.type = type;
    this.studentId = studentId;
    this.name = name;
    this.relation = relation;
    this.education = education;
    this.occupation = occupation;
    this.income = income;
    this.address = address;
    this.city = city;
    this.country = country;
    this.state = state;
    this.phoneNumber = phoneNumber;
    this.mobileNumber = mobileNumber;
    this.email = email;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      t: this.type,
      sid: this.studentId,
      gn: this.name,
      gr: this.relation,
      ge: this.education,
      go: this.occupation,
      gi: this.income,
      ga: this.address,
      gc: this.city,
      gcn: this.country,
      gs: this.state,
      gp: this.phoneNumber,
      gm: this.mobileNumber,
      gem: this.email,
    };

    return data;
  }
}

export default UpdateStudentGuardian;
