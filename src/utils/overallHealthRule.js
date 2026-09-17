export function calculateOverallHealth(
  physical,
  mental
) {


  const priority = {

    green:1,
    yellow:2,
    orange:3,
    red:4

  };


  const maxRisk =
    Math.max(
      priority[physical.color] || 1,
      priority[mental.color] || 1
    );



  if(maxRisk === 4){

    return {

      color:"red",
      label:"ความเสี่ยงสูง",
      description:
      "ควรได้รับการติดตามสุขภาพอย่างใกล้ชิด"

    };

  }



  if(maxRisk === 3){

    return {

      color:"orange",
      label:"มีความเสี่ยง",
      description:
      "ควรปรับพฤติกรรมและติดตามผล"

    };

  }



  if(maxRisk === 2){

    return {

      color:"yellow",
      label:"ควรเฝ้าระวัง",
      description:
      "ควรดูแลสุขภาพอย่างต่อเนื่อง"

    };

  }



  return {

    color:"green",
    label:"สุขภาพดี",
    description:
    "สถานะสุขภาพอยู่ในเกณฑ์ดี"

  };


}