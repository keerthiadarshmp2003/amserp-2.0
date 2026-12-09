import EndpointClass from "../../../BaseEndpoint";

class CreateStudentContact extends EndpointClass {
  type: string = "";
  studentId: string = "";
  presentAddress: string = "";
  permanentAddress: string = "";
  city: string = "";
  pinCode: string = "";
  country: string = "";
  state: string = "";
  phoneNumber: string = "";
  mobileNumber: string = "";
  email: string = "";
  isPermanentAddress: boolean = false;

  constructor() {
    super("/student", EndpointClass.METHODS.POST, true, []);
  }

  input(
    type: string,
    studentId: string,
    presentAddress: string,
    permanentAddress: string,
    city: string,
    pinCode: string,
    country: string,
    state: string,
    phoneNumber: string,
    mobileNumber: string,
    email: string,
    isPermanentAddress: boolean
  ) {
    this.type = type;
    this.studentId = studentId;
    this.presentAddress = presentAddress;
    this.permanentAddress = permanentAddress;
    this.city = city;
    this.pinCode = pinCode;
    this.country = country;
    this.state = state;
    this.phoneNumber = phoneNumber;
    this.mobileNumber = mobileNumber;
    this.email = email;
    this.isPermanentAddress = isPermanentAddress;
    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      t: this.type,
      sid: this.studentId,
      pa: this.presentAddress,
      pma: this.permanentAddress,
      cy: this.city,
      p: this.pinCode,
      cn: this.country,
      st: this.state,
      pn: this.phoneNumber,
      m: this.mobileNumber,
      e: this.email,
      is: this.isPermanentAddress,
    };

    return data;
  }
}

export default CreateStudentContact;
