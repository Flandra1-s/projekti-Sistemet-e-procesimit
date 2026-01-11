RAPORT TEKNIK – COFFEE ORDER MANAGEMENT SYSTEM
Sistemet e Procesimit të të Dhënave (SPDD)

Lënda: Sistemet e Procesimit të të Dhënave (SPDD)
Profesor: Prof. Dr. sc. Liridon Hoti
Institucioni: [Emri i Institucionit]
Studentë: Ema Miftari, Flandra Sylejmani, Vlera Sadiku
Data: [Data e Përfundimit]

PËRMBLEDHJE EKZEKUTIVE (ABSTRACT / EXECUTIVE SUMMARY)
Ky raport teknik prezanton projektin “Coffee Order Management System”, të cilin e kemi zhvilluar si grup studentësh në kuadër të lëndës SPDD. Sistemi ka për qëllim menaxhimin e artikujve të menysë dhe porosive në një ambient kafeneje, si dhe gjenerimin e raporteve bazuar në të dhënat e ruajtura.

Zgjidhja jonë është ndërtuar me arkitekturë me tre shtresa:
Frontend: React + TypeScript (ndërfaqja e përdoruesit)
Backend: FastAPI + Python (logjika dhe shërbimet REST)
Database: PostgreSQL (ruajtja dhe query-t e të dhënave)

Në kuadër të projektit kemi implementuar funksionalitete kryesore si: menaxhimi i artikujve të menysë (CRUD), krijimi dhe menaxhimi i porosive, llogaritja e totalit server-side, si dhe raportimi ditor/mujor me agregime. Gjithashtu, kemi integruar autentifikim me JWT dhe autorizim me role (RBAC) për të ndarë aksesin sipas përdoruesit.

QËLLIMI DHE OBJEKTIVAT E PROJEKTIT
2.1 Qëllimi i Projektit
Qëllimi kryesor i projektit është të demonstrojmë një sistem praktik për menaxhimin dhe procesimin e të dhënave, duke aplikuar konceptet kryesore të lëndës SPDD: organizimi i të dhënave, ruajtja, përpunimi, agregimi dhe raportimi, si dhe sigurimi i aksesit në mënyrë të kontrolluar.

2.2 Objektivat
Objektivat që kemi synuar të realizojmë janë:
Procesimi i të dhënave përmes agregimeve (SUM, COUNT, AVG) në raportim.
Ndarja e sistemit në shtresa (frontend, backend, data layer) për organizim dhe mirëmbajtje më të lehtë.
Përdorimi i PostgreSQL për ruajtje relacionale dhe integritet të të dhënave.
Ndërtimi i API-ve REST për komunikim mes komponentëve.
Implementimi i autentifikimit dhe autorizimit sipas roleve.
Dizajnim i projektit në mënyrë të qartë dhe të dokumentuar për ekzekutim lokal.

ANALIZA E KËRKESAVE FUNKSIONALE DHE JO-FUNKSIONALE

3.1 Kërkesat Funksionale
3.1.1 Menaxhimi i Menysë
FR-1: Sistemi lejon krijimin, përditësimin dhe fshirjen e artikujve të menysë.
FR-2: Sistemi mbështet kategorizimin e artikujve.
FR-3: Sistemi mbështet ngarkimin e imazheve (nëse është implementuar).
FR-4: Sistemi mbështet soft delete / deaktivim të artikujve.

3.1.2 Menaxhimi i Porosive
FR-5: Sistemi lejon krijimin e porosive nga role të ndryshme (admin/staff) dhe/ose guest.
FR-6: Sistemi menaxhon statuset e porosive (p.sh. NEW, PREPARING, READY, COMPLETED, CANCELLED).
FR-7: Totali i porosisë llogaritet në backend (server-side).
FR-8: Sistemi ruan historikun e ndryshimeve të statusit (nëse është implementuar).

3.1.3 Raportimi
FR-9: Gjenerim raportesh ditore me agregime (numri i porosive, të ardhurat totale, mesatarja).
FR-10: Gjenerim raportesh mujore me breakdown ditor (nëse është implementuar).
FR-11: Mbështetje për filtrime sipas datave / intervaleve.

3.1.4 Autentifikimi dhe Autorizimi
FR-12: Login me kredenciale (username/password).
FR-13: Role-based access (ADMIN, STAFF, CLIENT/GUEST).
FR-14: Guest mode (nëse është implementuar).

3.2 Kërkesat Jo-Funskionale
Performance
NFR-1: Endpoint-et kryesore të jenë responsive në kushte normale lokale.
NFR-2: Raportet të gjenerohen në kohë të arsyeshme për dataset tipik testimi.

Siguria
NFR-3: Fjalëkalimet ruhen si hash (p.sh. bcrypt).
NFR-4: JWT token ka afat skadimi (expiration).
NFR-5: Validimi i input-it bëhet në backend (dhe në frontend kur është e nevojshme).

Maintainability
NFR-6: Kodi është i organizuar në module të qarta (api/services/repositories).
NFR-7: Dokumentacioni është i përditësuar për ekzekutim dhe dorëzim.

PROJEKTIMI I SISTEMIT

4.1 Arkitektura
Sistemi përdor arkitekturë me tre shtresa:
Presentation Layer: React + TypeScript (UI dhe komunikimi me API)
Business Layer: FastAPI + Python (validime, logjikë biznesi, endpoints)
Data Layer: PostgreSQL (ruajtja e të dhënave dhe query-t)

4.2 Rrjedha e të Dhënave
Krijimi i Porosisë (shembull rrjedhe)
Përdoruesi plotëson të dhënat në UI.

Frontend dërgon kërkesë POST në endpoint për porosi.
Backend validon payload-in me schema (p.sh. Pydantic).
Backend lexon artikujt nga DB dhe llogarit totalin.
Backend krijon porosinë dhe artikujt e saj brenda një transaksioni.
Backend kthen përgjigje me ID dhe statusin.

Frontend përditëson UI.
Gjenerimi i Raporteve

Përdoruesi zgjedh intervalin kohor.
Frontend thërret endpoint-in e raportimit (GET).
Backend kryen query me agregime.
Backend kthen rezultatet në JSON dhe UI i shfaq.

4.3 Modeli i të Dhënave (Entitetet kryesore)

Users: id, username, password_hash, role, created_at
MenuItems: id, name, category, description, price, is_active, image_url, created_at, updated_at
Orders: id, customer_name, contact fields, status, total_amount, created_at, updated_at
OrderItems: id, order_id, menu_item_id, quantity, unit_price
OrderStatusHistory: id, order_id, status, note, created_at (nëse është implementuar)

PËRSHKRIMI I IMPLEMENTIMIT

5.1 Teknologjitë
Backend: FastAPI, SQLAlchemy, Alembic, PostgreSQL, JWT, bcrypt
Frontend: React, TypeScript, Axios, Tailwind CSS, TanStack Query (nëse përdoret)

5.2 Organizimi i Projektit
Backend:
API layer (endpoints): auth, menu_items, orders, reports
Service layer: logjika e biznesit dhe validimet
Repository layer: query dhe operacione me DB

Frontend:
Pages: Guest menu/order, Admin menu, Reports
Services: thirrjet HTTP ndaj backend-it
Components/UI: komponentë të ripërdorshëm

5.3 Shembuj të procesimit (përshkrim)
Totalet e porosisë llogariten në backend për korrektësi dhe siguri.
Raportet përdorin agregime (COUNT, SUM, AVG) për të nxjerrë statistika ditore/mujore.
Krijimi i porosisë kryhet me transaksion DB për të ruajtur integritetin.
Shënim: Fragmentet e kodit mund të vendosen në Shtojca, vetëm si pjesë ilustruese (jo të gjitha file-t).

TESTIMI DHE REZULTATET

6.1 Strategjia e Testimit
Verifikim funksional i endpoint-eve kryesore (auth, menu, orders, reports).
Testim i UI: krijimi i porosisë, ndryshimi i statusit, shfaqja e raporteve.
Testim me dataset testues (artikuj menu + disa porosi).

6.2 Rezultatet
Kërkesat funksionale bazë janë realizuar dhe testuar në ambient lokal.
Autentifikimi dhe autorizimi funksionojnë sipas roleve të implementuara.
Raportimi kthen vlera të agreguara sipas intervaleve të zgjedhura.

PËRFUNDIME DHE REKOMANDIME

7.1 Përfundime
Projekti demonstron një zgjidhje funksionale për menaxhimin e porosive dhe procesimin e të dhënave në një sistem të thjeshtë biznesi. Arkitektura me tre shtresa e bën sistemin të organizuar dhe të kuptueshëm, ndërsa përdorimi i PostgreSQL dhe API-ve REST mbulon kërkesat kryesore të lëndës SPDD.

7.2 Rekomandime për përmirësime
Caching (p.sh. Redis) për shpejtim të query-ve të shpeshta.
Message queue (p.sh. RabbitMQ/Kafka) për procese asinkrone (opsionale).
Monitoring/logging më i avancuar.
Rate limiting dhe hardening i sigurisë për skenarë realë.

REFERENCA
FastAPI Documentation, (2025-2026) dokumentacion zyrtar.
React Documentation,(2025-2026) dokumentacion zyrtar.
PostgreSQL Documentation, (2025-2026) dokumentacion zyrtar.
SQLAlchemy Documentation, (2025-2026) dokumentacion zyrtar.
TanStack Query Documentation, (2025-2026) dokumentacion zyrtar (nëse përdoret).

Materialet e kursit SPDD, Prof. Dr. sc. Liridon Hoti, [UBT], (2025-2026).

