import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

import {
    Card,
    Button,
    Input,
    SectionTitle
} from "../components/ui";


export default function Login() {


    const { login } = useAuth();

    const navigate = useNavigate();


    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");



    const submit = async (e) => {

        e.preventDefault();

        const success = await login(email, password);

        if (success) {
            navigate("/");
        }

    };



    return (

        <div className="min-h-screen flex items-center justify-center bg-slate-100">


            <form onSubmit={submit}>

                <Card >


                    <SectionTitle
                        title="Login"
                        subtitle="Access your personal health dashboard"
                    />



                    <Input
                        className="mb-3"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />


                    <Input
                        type="password"
                        className="mb-5"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />


                    <Button
                        type="submit"
                        className="w-full"
                    >
                        Login
                    </Button>


                </Card>


            </form>


        </div>

    );

}