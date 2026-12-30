import assert from "node:assert/strict";
import test from "node:test";
import { BUNDLED_KNOWLEDGE } from "@/data/studio-knowledge";
import { redact } from "@/lib/workroom/redact";

test("private details never leave the site", () => {
  const cases: [string, string[]][] = [
    ["Email me at priya.sharma+work@gmail.co.in please", ["priya", "gmail"]],
    ["write to rahul (at) gmail (dot) com", ["rahul", "gmail"]],
    ["rahul dot k at gmail dot com", ["gmail"]],
    ["call 9876543210", ["9876543210"]],
    ["call +91 98765 43210 or 098765-43210", ["98765", "43210"]],
    ["my number is (555) 123-4567", ["555", "4567"]],
    ["+44 20 7946 0958", ["7946"]],
    ["mera number ९८७६५४३२१० hai", ["९८७६"]],
    ["nine eight seven six five four three two one zero", ["seven six"]],
    ["budget 50000, phone 9876543210", ["9876543210"]],
    ["card 4111 1111 1111 1111 cvv 123", ["4111", "1111", "123"]],
    ["aadhaar 2345 6789 0123", ["2345", "6789"]],
    ["PAN ABCDE1234F and GSTIN 09ABCDE1234F1Z5", ["ABCDE1234F", "09ABC"]],
    ["account 123456789012 IFSC HDFC0001234", ["123456789012", "HDFC0001234"]],
    ["rahul     at     gmail     dot     com", ["gmail"]],
    ["Need a site   \nName: Priya Sharma", ["Priya", "Sharma"]],
    ["Need a site \r\n\r\n\r\nName: Priya Sharma", ["Priya", "Sharma"]],
    ["pay me on priya@okhdfcbank", ["priya", "okhdfc"]],
    ["passport is K1234567", ["K1234567"]],
    ["my password is hunter2!", ["hunter2"]],
    ["password: Tr0ub4dor&3", ["Tr0ub4dor"]],
    ["the OTP is 482913", ["482913"]],
    ["api key: abcd-efgh", ["abcd-efgh"]],
    ["use " + "sk-" + "ant-REDACTED", ["abcdef"]],
    ["AIza" + "SyA-1234567890abcdefghijklmnopqrstu", ["AIza", "abcdef"]],
    ["see https://user:pw@example.com/a?token=xyz&email=me#frag", ["user:pw", "xyz", "frag"]],
    ["My name is Priya Sharma and I run a bakery", ["Priya", "Sharma"]],
    ["mera naam Rahul hai", ["Rahul"]],
    ["Name: Priya Sharma\nNeed a site", ["Priya"]],
    ["my address is 12 MG Road, Mirzapur 231001", ["MG Road", "231001"]],
    ["date of birth: 12 March 1990", ["1990"]],
  ];
  for (const [text, secrets] of cases) for (const secret of secrets) assert.ok(!redact(text).includes(secret), `${text} -> ${redact(text)}`);
  assert.match(redact("My name is Priya Sharma and I run a bakery"), /and I run a bakery$/);
});

test("prices, budgets, dates and ordinary questions are untouched", () => {
  for (const text of [
    "My budget is ₹50,000 to ₹80,000",
    "budget 30000 - 35000 rupees",
    "budget is 5000000",
    "Rs. 1500000 or INR 2500000",
    "$1,500 to $2,000",
    "We launch on 2027-03-15",
    "We launch on 15/03/2027",
    "I need a 10 page website with 3 forms in 2027",
    "Can you look at example.com and tell me what it would cost?",
    "Is hosting for 24/7 traffic and 100000 users included?",
    "mujhe pata hai ki website chahiye",
    "Build a design token system",
    "We use Next.js 16, React 19 and PostgreSQL",
    "Email and phone support, please",
    "https://www.cozycrafts.shop/ looks good",
  ]) assert.equal(redact(text), text);
});

test("the studio's own published details survive in earlier replies", () => {
  for (const { title, body } of BUNDLED_KNOWLEDGE.entries) assert.equal(redact(body), body, title);
  // Only the exact published link is kept whole
  assert.equal(redact("https://play.google.com/store/apps/details?id=com.dukaanx.dukaanx&token=abc"), "https://play.google.com/store/apps/details");
});

test("a very long hostile message is handled quickly", () => {
  const started = Date.now();
  for (const piece of ["a.", "1 ", "one ", "a at ", "-", "x@", "A1", "address is ", " ", "\n", "\t ", "a at" + " ".repeat(40), "a [ at" + " ".repeat(300), "a at b" + " ".repeat(90) + "dot "]) redact(piece.repeat(Math.ceil(6000 / piece.length)));
  assert.ok(Date.now() - started < 1000, `${Date.now() - started} ms`);
});
