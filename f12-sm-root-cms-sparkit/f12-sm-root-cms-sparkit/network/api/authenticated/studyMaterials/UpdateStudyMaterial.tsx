import EndpointClass from "../../BaseEndpoint";

class UpdateStudyMaterial extends EndpointClass {
  orgId: string = "";
  title: string = "";
  classId: string = "";
  divisionId: string = "";
  subjectId: string = "";
  description: string = "";
  status: boolean = false;

  constructor(id: string) {
    super("/diary/study-material/{{1}}", EndpointClass.METHODS.PATCH, true, [
      id,
    ]);
  }

  input(
    orgId: string,
    title: string,
    status: boolean,
    classId: string,
    divisionId: string,
    subjectId: string,
    description: string
  ) {
    this.orgId = orgId;
    this.title = title;
    this.status = status;
    this.classId = classId;
    this.divisionId = divisionId;
    this.subjectId = subjectId;
    this.description = description;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      t: this.title,
      ia: this.status,
      ci: this.classId,
      di: this.divisionId,
      si: this.subjectId,
      d: this.description,
    };

    return data;
  }
}

export default UpdateStudyMaterial;
