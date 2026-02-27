import {SignupForm} from "@/components/forms/auth/signup-form";
import {FormHeader} from "@/components/header";
import {UserPlus} from "lucide-react";

const SignupPage = () => {
    return (
        <div>
            <FormHeader icon={<UserPlus />} title={"Create a new account"} description={"Fill out details below."}/>
            <SignupForm />
        </div>
    )
}

export default SignupPage;