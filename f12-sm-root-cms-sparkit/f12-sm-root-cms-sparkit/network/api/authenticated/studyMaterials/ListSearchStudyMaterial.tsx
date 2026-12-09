import EndpointClass from "../../BaseEndpoint";

class ListSearchStudyMaterial extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  classId: string = "";
  divisionId: string = "";
  orgId: string = "";

  constructor() {
    super("/diary/study-material", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    orgId: string,
    classId: string,
    divisionId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.classId = classId;
    this.divisionId = divisionId;
    this.orgId = orgId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      ci: this.classId,
      di: this.divisionId,
      oi: this.orgId,
    };

    return data;
  }
}

export default ListSearchStudyMaterial;
