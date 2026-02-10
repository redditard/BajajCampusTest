#!/bin/bash
BASE="https://subperiosteal-hoveringly-kandy.ngrok-free.dev"
echo "--- GET /health ---"
curl -s $BASE/health | python3 -m json.tool

echo -e "\n--- fibonacci(7) ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"fibonacci":7}' | python3 -m json.tool

echo -e "\n--- prime filter ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"prime":[2,4,7,9,11]}' | python3 -m json.tool

echo -e "\n--- lcm ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"lcm":[12,18,24]}' | python3 -m json.tool

echo -e "\n--- hcf ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"hcf":[24,36,60]}' | python3 -m json.tool

echo -e "\n--- AI ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"AI":"What is the capital city of Maharashtra?"}' | python3 -m json.tool

echo -e "\n--- EDGE: empty body ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{}' | python3 -m json.tool

echo -e "\n--- EDGE: multiple keys ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"fibonacci":5,"prime":[2,3]}' | python3 -m json.tool

echo -e "\n--- EDGE: unknown key ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: application/json" -d '{"random":"value"}' | python3 -m json.tool

echo -e "\n--- EDGE: wrong content-type ---"
curl -s -X POST $BASE/bfhl -H "Content-Type: text/plain" -d '{"fibonacci":5}' | python3 -m json.tool

echo -e "\n--- EDGE: 404 route ---"
curl -s $BASE/nonexistent | python3 -m json.tool
