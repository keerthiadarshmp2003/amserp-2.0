import EndpointClass from "../../BaseEndpoint";

class UpdateClass extends EndpointClass {
  orgId: string = "";
  academicId: string = "";
  className: string = "";
  classCode: string = "";
  status: string = "";
  attendanceType: string = "";
  minimumAttendance: string = "";
  totalWorkingDays: string = "";
  syllabusName: string = "";
  description: string = "";

  constructor(id: string) {
    super("/class/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
  }

  input(
    orgId: string,
    academicId: string,
    className: string,
    classCode: string,
    attendanceType: string,
    minimumAttendance: string,
    totalWorkingDays: string,
    syllabusName: string,
    status: string,
    description: string
  ) {
    this.orgId = orgId;
    this.academicId = academicId;
    this.className = className;
    this.classCode = classCode;
    this.status = status;
    this.attendanceType = attendanceType;
    this.minimumAttendance = minimumAttendance;
    this.totalWorkingDays = totalWorkingDays;
    this.syllabusName = syllabusName;
    this.description = description;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      ai: this.academicId,
      n: this.className,
      c: this.classCode,
      at: this.attendanceType,
      ma: this.minimumAttendance,
      twd: this.totalWorkingDays,
      s: this.syllabusName,
      ia: this.status,
      d: this.description,
    };

    return data;
  }
}

export default UpdateClass;
