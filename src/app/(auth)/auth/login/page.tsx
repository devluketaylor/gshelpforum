
import {LoginForm} from "@/components/forms/auth/login-form";
import {FormHeader} from "@/components/header";
import {LogIn} from "lucide-react";

const LoginPage = () => {
    return (
        <div>
            <FormHeader icon={<LogIn />} description={"Fill out details below."} title={"Login to your account"} />
            <LoginForm />
        </div>
    )
}

export default LoginPage;