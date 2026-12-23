import json, time, urllib.request
BASE = "https://tienda.mercadona.es/api"
CP = "28020"
UA = {"User-Agent": "Mozilla/5.0", "Content-Type": "application/json"}

def call(url, data=None, method="GET"):
    req = urllib.request.Request(url, data=data, headers=UA, method=method)
    with urllib.request.urlopen(req, timeout=30) as r:
        body = r.read()
        return r.headers, json.loads(body) if body else {}

try:
    h, _ = call(f"{BASE}/postal-codes/actions/change-pc/", json.dumps({"new_postal_code": CP}).encode(), "PUT")
    wh = h["x-customer-wh"] or "mad1"
except Exception as e:
    print("Code postal non résolu :", e)
    wh = "mad1"

try:
    with open("catalogue.json", encoding="utf-8") as f:
        eans = {p["id"]: p["ean"] for p in json.load(f)["produits"] if "ean" in p}
except FileNotFoundError:
    eans = {}

q = f"?lang=es&wh={wh}"
produits = {}
for section in call(f"{BASE}/categories/{q}")[1]["results"]:
    for sub in section["categories"]:
        time.sleep(1)
        for groupe in call(f"{BASE}/categories/{sub['id']}/{q}")[1]["categories"]:
            for p in groupe["products"]:
                produits[p["id"]] = {"id": p["id"], "n": p["display_name"], "img": p["thumbnail"],
                                     "prix": p["price_instructions"]["unit_price"]}

nouveaux = 0
for i, p in produits.items():
    if i in eans:
        p["ean"] = eans[i]
    elif nouveaux < 500:  # codes-barres récupérés petit à petit
        nouveaux += 1
        time.sleep(1)
        try:
            p["ean"] = call(f"{BASE}/products/{i}/{q}")[1].get("ean")
        except Exception as e:
            print(i, e)

if not produits:
    raise SystemExit("Catalogue vide, ancien fichier conservé")
with open("catalogue.json", "w", encoding="utf-8") as f:
    json.dump({"produits": list(produits.values())}, f, ensure_ascii=False)
print(len(produits), "produits, entrepôt", wh)
