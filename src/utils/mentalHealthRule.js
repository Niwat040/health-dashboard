export function calculateMentalLevel(data) {


  const phq9 = Number(data.phq9 || 0);
  const st5 = Number(data.st5 || 0);



  let score = 0;



  // PHQ-9

  if(phq9 >= 15){

    score += 3;

  }

  else if(phq9 >= 5){

    score += 1;

  }




  // ST-5

  if(st5 >= 9){

    score += 3;

  }

  else if(st5 >= 5){

    score += 1;

  }





  if(score >= 5){

    return {

      color:"red",

      level:"เสี่ยงสูง",

      description:
      "ควรได้รับการประเมินเพิ่มเติม"

    };

  }





  if(score >= 2){

    return {

      color:"yellow",

      level:"ควรเฝ้าระวัง",

      description:
      "ควรติดตามสุขภาพจิตอย่างต่อเนื่อง"

    };

  }





  return {

    color:"green",

    level:"ปกติ",

    description:
    "สุขภาพจิตอยู่ในเกณฑ์ดี"

  };


}