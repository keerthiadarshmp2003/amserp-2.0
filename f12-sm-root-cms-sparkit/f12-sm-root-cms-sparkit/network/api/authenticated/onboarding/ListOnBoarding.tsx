import EndpointClass from "../../BaseEndpoint";

class ListSearchSubject extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;

  constructor() {
    super("/student/import/files", EndpointClass.METHODS.GET, true, []);
  }

  input(limit: number, pageNumber: number) {
    this.limit = limit;
    this.pageNumber = pageNumber;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
    };

    return data;
  }
}

export default ListSearchSubject;
