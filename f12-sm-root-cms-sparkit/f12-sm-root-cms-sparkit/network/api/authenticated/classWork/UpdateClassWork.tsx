import EndpointClass from "../../BaseEndpoint";

class UpdateHomeWork extends EndpointClass {
  orgId: string = "";
  title: string = "";
  description: string = "";
  audienceType: string = "";
  classId: string = "";
  divisionId: string = "";
  subjectId: string = "";
  studentId: string = "";
  status: boolean = false;
  isCompleted: boolean = false;

  constructor(id: string) {
    super("/diary/class-work/{{1}}", EndpointClass.METHODS.PATCH, true, [id]);
  }

  input(
    orgId: string,
    title: string,
    description: string,
    audienceType: string,
    status: boolean,
    isCompleted: boolean,
    classId: string,
    divisionId: string,
    subjectId: string,
    studentId: string
  ) {
    this.orgId = orgId;
    this.title = title;
    this.description = description;
    this.audienceType = audienceType;
    this.isCompleted = isCompleted;
    this.status = status;
    this.classId = classId;
    this.divisionId = divisionId;
    this.subjectId = subjectId;
    this.studentId = studentId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      t: this.title,
      d: this.description,
      at: this.audienceType,
      ia: this.status,
      ic: this.isCompleted,
      ci: this.classId,
      di: this.divisionId,
      s: this.subjectId,
      a: this.studentId,
    };

    return data;
  }
}

export default UpdateHomeWork;
