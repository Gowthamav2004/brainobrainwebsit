import urllib.request
import re
import os
from urllib.parse import urljoin

url = "http://www.brainobrain.com"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    html = urllib.request.urlopen(req).read().decode('utf-8', errors='ignore')
except Exception as e:
    print("Failed to fetch:", e)
    exit(1)

# Find all img src attributes
img_urls = re.findall(r'<img[^>]+src=["\']([^"\']+)["\']', html, re.IGNORECASE)

output_dir = r"G:\Code\brainobrain web\public\images\gallery"
os.makedirs(output_dir, exist_ok=True)

count = 0
for src in img_urls:
    if "data:image" in src:
        continue
    abs_url = urljoin(url, src)
    if not (abs_url.lower().endswith(".jpg") or abs_url.lower().endswith(".png") or abs_url.lower().endswith(".jpeg")):
        continue
        
    filename = os.path.basename(abs_url.split("?")[0])
    if not filename:
        continue
        
    try:
        urllib.request.urlretrieve(abs_url, os.path.join(output_dir, filename))
        print(f"Downloaded {filename}")
        count += 1
        if count >= 15:
            break
    except Exception as e:
        print(f"Failed to download {abs_url}: {e}")

print(f"Total downloaded: {count}")
