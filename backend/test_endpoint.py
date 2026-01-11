"""
Quick test script to verify the menu-items endpoint works
Run: python test_endpoint.py
"""
import requests

url = "http://localhost:8000/api/v1/menu-items?page_size=100"
response = requests.get(url)

print(f"Status Code: {response.status_code}")
print(f"Headers: {dict(response.headers)}")
print(f"Response: {response.text}")

if response.status_code == 200:
    data = response.json()
    print(f"\nSuccess! Found {data.get('total', 0)} items")
    print(f"Items: {len(data.get('items', []))}")
else:
    print(f"\nError: {response.status_code}")

