// รูปแบบวันที่กลางของ Dashboard (ค.ศ. ภาษาไทย)
export const formatThaiDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("th-TH", { dateStyle: "medium" });
};
