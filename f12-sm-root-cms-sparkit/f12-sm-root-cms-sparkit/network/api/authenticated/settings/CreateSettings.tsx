import EndpointClass from "../../BaseEndpoint";

class CreateSettings extends EndpointClass {
  key: string = "";
  value: string = "";

  constructor(id: string) {
    super(
      "/organization/cms/organization/settings/{{1}}",
      EndpointClass.METHODS.POST,
      true,
      [id]
    );
  }

  input(key: string, value: string) {
    this.key = key;
    this.value = value;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      k: this.key,
      v: this.value,
    };

    return data;
  }
}

export default CreateSettings;
