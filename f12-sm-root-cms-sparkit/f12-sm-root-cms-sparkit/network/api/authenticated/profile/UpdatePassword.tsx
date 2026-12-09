import EndpointClass from "../../BaseEndpoint";

class UpdatePassword extends EndpointClass {
    id: string = "";
    password: string = "";

    constructor() {
        super("/user/cms/password", EndpointClass.METHODS.PATCH, true, []);
    }

    input(password: string) {
        this.password = password;
        this.set_input = true;
    }

    getInput() {
        if (!this.requires_input)
            return null;

        let data: object = {
            id: this.id,
            password: this.password,
        };

        return data;
    }
}

export default UpdatePassword;
