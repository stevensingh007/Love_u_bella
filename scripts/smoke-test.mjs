import assert from "node:assert/strict";

const BASE_URL = (process.env.BASE_URL || "http://127.0.0.1:3099").replace(/\/+$/, "");

async function run() {
  // a) GET / returns HTTP 200 and HTML contains "For You, Always" and "manifest.webmanifest"
  {
    const res = await fetch(`${BASE_URL}/`);
    assert.equal(res.status, 200, `GET / expected 200, got ${res.status}`);
    const html = await res.text();
    assert.ok(html.includes("For You, Always"), 'GET / HTML missing "For You, Always"');
    assert.ok(html.includes("manifest.webmanifest"), 'GET / HTML missing "manifest.webmanifest"');
    console.log("PASS a) GET /");
  }

  // b) GET /sw.js returns HTTP 200 and contains "connected-v3" and "/api/"
  {
    const res = await fetch(`${BASE_URL}/sw.js`);
    assert.equal(res.status, 200, `GET /sw.js expected 200, got ${res.status}`);
    const sw = await res.text();
    assert.ok(sw.includes("connected-v3"), 'GET /sw.js missing "connected-v3"');
    assert.ok(sw.includes("/api/"), 'GET /sw.js missing "/api/"');
    console.log("PASS b) GET /sw.js");
  }

  // c) GET /api/bucket-list returns HTTP 200 JSON with items array (length >= 5)
  let initialDone;
  {
    const res = await fetch(`${BASE_URL}/api/bucket-list`);
    assert.equal(res.status, 200, `GET /api/bucket-list expected 200, got ${res.status}`);
    const data = await res.json();
    assert.ok(Array.isArray(data.items), "GET /api/bucket-list items is not an array");
    assert.ok(
      data.items.length >= 5,
      `GET /api/bucket-list expected items.length >= 5, got ${data.items.length}`
    );
    const item1 = data.items.find((item) => item.id === 1);
    assert.ok(item1, "GET /api/bucket-list missing item with id 1");
    initialDone = item1.done;
    console.log(`PASS c) GET /api/bucket-list (${data.items.length} items)`);
  }

  // d) POST /api/bucket-list toggle id: 1 returns 200 and toggles done; then toggle back
  {
    const res1 = await fetch(`${BASE_URL}/api/bucket-list`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle", id: 1 }),
    });
    assert.equal(res1.status, 200, `POST toggle expected 200, got ${res1.status}`);
    const data1 = await res1.json();
    const toggled1 = data1.items?.find((item) => item.id === 1);
    assert.ok(toggled1, "POST toggle response missing item 1");
    assert.equal(
      toggled1.done,
      !initialDone,
      `POST toggle expected done=${!initialDone}, got ${toggled1.done}`
    );

    const res2 = await fetch(`${BASE_URL}/api/bucket-list`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle", id: 1 }),
    });
    assert.equal(res2.status, 200, `POST toggle-back expected 200, got ${res2.status}`);
    const data2 = await res2.json();
    const restored1 = data2.items?.find((item) => item.id === 1);
    assert.ok(restored1, "POST toggle-back response missing item 1");
    assert.equal(
      restored1.done,
      initialDone,
      `POST toggle-back expected done=${initialDone}, got ${restored1.done}`
    );
    console.log("PASS d) POST /api/bucket-list toggle & restore");
  }

  // e) POST /api/bucket-list with invalid payload { action: "add", text: "" } returns HTTP 400
  {
    const res = await fetch(`${BASE_URL}/api/bucket-list`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add", text: "" }),
    });
    assert.equal(res.status, 400, `POST invalid add expected 400, got ${res.status}`);
    console.log("PASS e) POST /api/bucket-list invalid payload -> 400");
  }

  // f) GET /api/track, POST /api/track, and GET /stats
  {
    const resPost = await fetch(`${BASE_URL}/api/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "button", event: "smoke_test_btn" }),
    });
    assert.equal(resPost.status, 200, `POST /api/track expected 200, got ${resPost.status}`);

    const resGet = await fetch(`${BASE_URL}/api/track`);
    assert.equal(resGet.status, 200, `GET /api/track expected 200, got ${resGet.status}`);
    const stats = await resGet.json();
    assert.ok(stats.buttonCounts?.smoke_test_btn >= 1, "GET /api/track missing smoke_test_btn count");

    const resStats = await fetch(`${BASE_URL}/stats`);
    assert.equal(resStats.status, 200, `GET /stats expected 200, got ${resStats.status}`);
    console.log("PASS f) /api/track & /stats");
  }

  console.log("All smoke tests passed!");
}

run().catch((err) => {
  console.error("Smoke test failed:", err);
  process.exit(1);
});
