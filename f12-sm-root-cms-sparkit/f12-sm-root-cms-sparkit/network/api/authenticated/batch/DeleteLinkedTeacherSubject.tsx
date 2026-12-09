import EndpointClass from "../../BaseEndpoint";

class DeleteLinkedTeacherSubject extends EndpointClass {
  constructor(id: any) {
    super(
      "/class/batch/delete-linked-subject-teacher/{{1}}",
      EndpointClass.METHODS.DELETE,
      false,
      [id]
    );
  }

  input() {
    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {};

    return data;
  }
}

export default DeleteLinkedTeacherSubject;
