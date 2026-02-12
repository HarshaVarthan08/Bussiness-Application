const http = require('http');

function testAPI(path) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: 'GET'
        };

        const req = http.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    resolve({ path, status: res.statusCode, data: json });
                } catch (e) {
                    resolve({ path, status: res.statusCode, data: data.substring(0, 200) });
                }
            });
        });

        req.on('error', (error) => {
            reject({ path, error: error.message });
        });

        req.setTimeout(5000, () => {
            req.destroy();
            reject({ path, error: 'Timeout' });
        });

        req.end();
    });
}

async function runTests() {
    console.log('🧪 Testing API Endpoints...\n');

    const tests = [
        '/api/areas',
        '/api/shops?areaId=1',
        '/api/categories',
        '/api/products?categoryId=1'
    ];

    for (const test of tests) {
        try {
            const result = await testAPI(test);
            console.log(`✅ ${result.path}`);
            console.log(`   Status: ${result.status}`);
            if (Array.isArray(result.data)) {
                console.log(`   Data: ${result.data.length} items`);
                if (result.data.length > 0) {
                    console.log(`   Sample:`, JSON.stringify(result.data[0], null, 2));
                }
            } else {
                console.log(`   Data:`, JSON.stringify(result.data).substring(0, 100));
            }
            console.log('');
        } catch (error) {
            console.log(`❌ ${error.path}`);
            console.log(`   Error: ${error.error}\n`);
        }
    }
}

runTests();
