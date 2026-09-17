import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Card,
  Button,
  Input,
  SectionTitle
} from "../components/ui";


export default function Register() {


  const navigate = useNavigate();


  const [form, setForm] = useState({
    email: "",
    password: ""
  });



  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };



  const submit = (e) => {

    e.preventDefault();


    // จำลอง Register

    alert("Register Success");


    navigate("/login");

  };



  return (

    <div className="min-h-screen flex items-center justify-center bg-slate-100">


      <form onSubmit={submit}>
        <Card >

          <SectionTitle
            title="Register"
            subtitle="Create your health dashboard account"
          />



          <Input
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            className="mb-3"
          />


          <Input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password"
            className="mb-5"
          />



          <Button
            type="submit"
            className="w-full bg-green-600 hover:bg-green-700"
          >
            Create Account
          </Button>


        </Card>

      </form>


    </div>

  );

}