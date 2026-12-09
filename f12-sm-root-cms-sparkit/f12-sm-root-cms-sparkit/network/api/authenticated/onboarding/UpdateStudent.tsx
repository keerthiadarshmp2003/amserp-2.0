import { StudentImportData } from "@/interface/student/student";
import EndpointClass from "../../BaseEndpoint";

class UpdateStudent extends EndpointClass {
  orgId: string = "";
  importId: string = "";
  data: StudentImportData[] | any = [];

  constructor() {
    super("/student/import/save", EndpointClass.METHODS.POST, true, []);
  }

  input(orgId: string, importId: string, data: StudentImportData[] | any) {
    this.orgId = orgId;
    this.importId = importId;
    this.data = data;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      importId: this.importId,
      data: this.data,
    };

    return data;
  }
}

export default UpdateStudent;
