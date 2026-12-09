import EndpointClass from "../../BaseEndpoint";

class ListSearchStudent extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";
  classId: string = "";
  divisionId: string = "";
  guardianId: string = "";
  academicId: string = "";
  isAlphaBet: boolean = false;
  isWithdraw: boolean = false;
  order: number = 0;
  gender: string = "";

  constructor() {
    super("/student", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    search: string,
    orgId: string,
    classId: string,
    divisionId: string,
    guardianId: string,
    academicId: string,
    isAlphaBet: boolean,
    order: number,
    gender: string,
    isWithdraw: boolean
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;
    this.classId = classId;
    this.divisionId = divisionId;
    this.guardianId = guardianId;
    this.academicId = academicId;
    this.isAlphaBet = isAlphaBet;
    this.order = order;
    this.gender = gender;
    this.isWithdraw = isWithdraw;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      s: this.search,
      oi: this.orgId,
      ci: this.classId,
      di: this.divisionId,
      gi: this.guardianId,
      ai: this.academicId,
      al: this.isAlphaBet,
      or: this.order,
      g: this.gender,
      iw: this.isWithdraw ? 1 : undefined,
    };

    return data;
  }
}

export default ListSearchStudent;
