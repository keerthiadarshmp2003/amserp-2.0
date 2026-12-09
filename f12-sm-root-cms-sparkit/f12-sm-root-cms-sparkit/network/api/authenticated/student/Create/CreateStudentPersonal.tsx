import EndpointClass from "../../../BaseEndpoint";

class CreateStudentPersonal extends EndpointClass {
  type: string = "";
  uniqueId: string = "";
  registerNo: string = "";
  joiningDate: string = "";
  course: string = "";
  batch: string = "";
  firstName: string = "";
  middleName: string = "";
  lastName: string = "";
  dateOfBirth: string = "";
  gender: string = "";
  bloodGroup: string = "";
  birthPlace: string = "";
  nationality: string = "";
  rollNo: string = "";
  motherTougue: string = "";
  feeWaiverCategory: string = "";
  religion: string = "";
  caste: string = "";
  house: string = "";
  studentCategory: string = "";
  aadhaarNo: string = "";
  birthCertificate: boolean = false;
  migrationCertificate: boolean = false;
  casteCertificate: boolean = false;
  transferCertificate: boolean = false;
  markList: boolean = false;

  constructor() {
    super("/student", EndpointClass.METHODS.POST, true, []);
  }

  input(
    type: string,
    uniqueId: string,
    registerNo: string,
    joiningDate: string,
    course: string,
    batch: string,
    firstName: string,
    middleName: string,
    lastName: string,
    dateOfBirth: string,
    gender: string,
    bloodGroup: string,
    birthPlace: string,
    nationality: string,
    rollNo: string,
    motherTougue: string,
    feeWaiverCategory: string,
    religion: string,
    caste: string,
    house: string,
    studentCategory: string,
    aadhaarNo: string,
    birthCertificate: boolean,
    migrationCertificate: boolean,
    casteCertificate: boolean,
    transferCertificate: boolean,
    markList: boolean
  ) {
    this.type = type;
    this.uniqueId = uniqueId;
    this.registerNo = registerNo;
    this.joiningDate = joiningDate;
    this.course = course;
    this.batch = batch;
    this.firstName = firstName;
    this.middleName = middleName;
    this.lastName = lastName;
    this.dateOfBirth = dateOfBirth;
    this.gender = gender;
    this.bloodGroup = bloodGroup;
    this.birthPlace = birthPlace;
    this.nationality = nationality;
    this.rollNo = rollNo;
    this.motherTougue = motherTougue;
    this.feeWaiverCategory = feeWaiverCategory;
    this.religion = religion;
    this.caste = caste;
    this.house = house;
    this.studentCategory = studentCategory;
    this.aadhaarNo = aadhaarNo;
    this.birthCertificate = birthCertificate;
    this.migrationCertificate = migrationCertificate;
    this.casteCertificate = casteCertificate;
    this.transferCertificate = transferCertificate;
    this.markList = markList;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      t: this.type,
      ui: this.uniqueId,
      rn: this.registerNo,
      jd: this.joiningDate,
      c: this.course,
      b: this.batch,
      fn: this.firstName,
      mn: this.middleName,
      ln: this.lastName,
      dob: this.dateOfBirth,
      g: this.gender,
      bg: this.bloodGroup,
      bp: this.birthPlace,
      nl: this.nationality,
      rl: this.rollNo,
      mt: this.motherTougue,
      fwc: this.feeWaiverCategory,
      rg: this.religion,
      ct: this.caste,
      h: this.house,
      sc: this.studentCategory,
      ad: this.aadhaarNo,
      bc: this.birthCertificate,
      mc: this.migrationCertificate,
      ml: this.markList,
      cc: this.casteCertificate,
      tc: this.transferCertificate,
    };

    return data;
  }
}

export default CreateStudentPersonal;
