const API_URL = "http://localhost:5000/api/ai";



export async function askAI(message, healthData){


  try {


    const response = await fetch(
      API_URL,
      {
        method:"POST",

        headers:{
          "Content-Type":"application/json"
        },


        body:JSON.stringify({

          message,

          healthData

        })

      }
    );



    if(!response.ok){

      throw new Error(
        "AI Service Error"
      );

    }



    const data =
      await response.json();



    return data.reply;



  }


  catch(error){


    console.error(
      error
    );


    return (
      "ไม่สามารถเชื่อมต่อ AI Assistant ได้ในขณะนี้"
    );


  }


}