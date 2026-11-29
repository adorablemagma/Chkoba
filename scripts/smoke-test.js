
const url = process.env.APP_URL || "http://localhost:8091";

async function smokeTest() {
    console.log(`Testing CHKOBBA at ${url}`);

    try {
        const response = await fetch(url, {
            signal: AbortSignal.timeout(5000)
        });

        const contentType = response.headers.get("content-type") || "";

        if (!response.ok) {
            throw new Error(`HTTP status: ${response.status}`);
        }

        if (!contentType.includes("text/html")) {
            throw new Error(`Unexpected content type: ${contentType}`);
        }

        console.log(`HTTP status: ${response.status}`);
        console.log(`Content-Type: ${contentType}`);
        console.log("SMOKE TEST: PASSED");

        process.exitCode = 0;

    } catch (error) {
        console.error(`SMOKE TEST: FAILED - ${error.message}`);
        process.exitCode = 1;
    }
}

smokeTest();
