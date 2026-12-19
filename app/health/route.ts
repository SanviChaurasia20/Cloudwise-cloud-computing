
export async function GET() {
  return Response.json({
    status: "ok",
    roll_no: process.env.ROLL_NO || "YOUR_ROLL_NUMBER",
    problem: "2",
    commit: process.env.COMMIT_ID || "development",
  });
}
