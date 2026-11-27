const dictionary = [
    // Tus contraseñas base
    "123456", "password", "12345678", "qwerty", "admin", "12345",
    "passw0rd123", "password12345678", "letmein", "welcome", "oviedo",
    "split", "erasmus", "seguridad", "root", "toor", "abc123", "monkey",

    // Secuencias numéricas y patrones de teclado
    "1234", "1234567", "123456789", "1234567890", "000000", "111111", "222222", "333333", "444444", "555555",
    "666666", "777777", "888888", "999999", "123123", "123321", "654321", "987654321", "0123456789", "112233",
    "121212", "131313", "101010", "0000", "1111", "2222", "3333", "4444", "5555", "6666",
    "7777", "8888", "9999", "12341234", "1234512345", "123456123", "123456789a", "123456a", "12345a", "1234a",
    "qwertyuiop", "qwerty123", "qwerty1", "qwert", "qwertz", "azerty", "asdfgh", "asdfghjkl", "asdf1234", "asdf",
    "zxcvbn", "zxcvbnm", "1q2w3e", "1q2w3e4r", "1q2w3e4r5t", "1qaz2wsx", "qazwsx", "qazwsxedc", "zaq12wsx", "1q2w3e4r5t6y",
    "0987654321", "11111111", "00000000", "88888888", "7777777", "696969", "420420", "102030", "147258", "147258369",
    "159753", "789456", "789456123", "321321", "456456", "789789", "123654", "159357", "2580", "0852",

    // Variantes de password / admin / sistema
    "password1", "password12", "password123", "password1234", "password!", "Password1", "Password123", "p@ssword", "p@ssw0rd", "passw0rd",
    "pass123", "pass1234", "pass", "passwd", "admin123", "admin1234", "admin1", "administrator", "Admin123", "root123",
    "user", "user123", "usuario", "usuario123", "guest", "test", "test123", "prueba", "prueba123", "demo",
    "demo123", "login", "acceso", "clave", "clave123", "contrasena", "contraseña", "contraseña123", "secreto", "secret",
    "secret123", "default", "changeme", "welcome1", "welcome123", "bienvenido", "hola", "hola123", "hola1234", "holamundo",

    // Años y fechas comunes
    "1980", "1981", "1982", "1983", "1984", "1985", "1986", "1987", "1988", "1989",
    "1990", "1991", "1992", "1993", "1994", "1995", "1996", "1997", "1998", "1999",
    "2000", "2001", "2002", "2003", "2004", "2005", "2006", "2007", "2008", "2009",
    "2010", "2011", "2012", "2013", "2014", "2015", "2016", "2017", "2018", "2019",
    "2020", "2021", "2022", "2023", "2024", "2025", "2026", "2027", "enero", "febrero",
    "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",

    // Nombres comunes (ES / EN)
    "carlos", "carlos123", "david", "david123", "daniel", "daniel123", "alejandro", "javier", "pablo", "sergio",
    "jorge", "alberto", "miguel", "antonio", "jose", "manuel", "francisco", "juan", "pedro", "luis",
    "diego", "adrian", "alvaro", "ruben", "ivan", "oscar", "raul", "fernando", "mario", "victor",
    "maria", "maria123", "laura", "laura123", "lucia", "paula", "marta", "andrea", "sara", "elena",
    "carmen", "ana", "sofia", "claudia", "alba", "patricia", "raquel", "irene", "cristina", "beatriz",
    "michael", "james", "john", "robert", "william", "richard", "thomas", "charles", "matthew", "anthony",
    "jessica", "ashley", "emily", "sarah", "samantha", "amanda", "melissa", "jennifer", "nicole", "elizabeth",
    "alex", "alex123", "chris", "kevin", "brian", "jason", "justin", "andrew", "ryan", "brandon",
    "nicolas", "mateo", "lucas", "hugo", "martin", "marcos", "gabriel", "samuel", "hector", "roberto",
    "valeria", "daniela", "natalia", "silvia", "noelia", "rocio", "esther", "eva", "julia", "nuria",

    // Nombres comunes (HR)
    "luka", "luka123", "marko", "marko123", "josip", "filip", "ante", "tomislav", "stjepan", "matej",
    "karlo", "nikola", "petar", "igor", "goran", "damir", "hrvoje", "domagoj", "kresimir", "jakov",
    "matija", "lovro", "bruno", "fran", "boris", "ivan123", "marko1", "luka1", "ante123", "josip123",
    "marija", "marija123", "ivana", "ivana123", "petra", "lucija", "lana", "mia", "nika", "ema",
    "maja", "martina", "kristina", "marina", "jelena", "sandra", "tamara", "nikolina", "katarina", "antonija",
    "dora", "klara", "tea", "lea", "ines", "tina", "matea", "sanja", "vesna", "gabrijela",

    // Palabras comunes en inglés
    "iloveyou", "love", "lovely", "sunshine", "princess", "football", "baseball", "basketball", "soccer", "hockey",
    "dragon", "shadow", "master", "superman", "batman", "spiderman", "ironman", "starwars", "matrix", "pokemon",
    "freedom", "whatever", "trustno1", "computer", "internet", "network", "security", "hacker", "coding", "python",
    "javascript", "linux", "windows", "apple", "google", "amazon", "netflix", "spotify", "discord", "gaming",
    "summer", "winter", "spring", "autumn", "monday", "friday", "sunday", "coffee", "chocolate", "cookie",
    "banana", "orange", "purple", "yellow", "silver", "golden", "diamond", "crystal", "rainbow", "thunder",
    "lightning", "phoenix", "tiger", "eagle", "falcon", "wolf", "shark", "panda", "koala", "dolphin",
    "killer", "hunter", "sniper", "warrior", "knight", "wizard", "ninja", "samurai", "viking", "pirate",
    "angel", "devil", "heaven", "hell", "magic", "power", "energy", "action", "music", "guitar",
    "piano", "movies", "cinema", "camera", "travel", "island", "ocean", "mountain", "forest", "river",

    // Palabras comunes en español
    "tequiero", "teamo", "amor", "amor123", "corazon", "estrella", "princesa", "futbol", "baloncesto", "tenis",
    "madrid", "barcelona", "valencia", "sevilla", "bilbao", "malaga", "zaragoza", "asturias", "gijon", "espana",
    "españa", "realmadrid", "barca", "atletico", "campeon", "campeones", "familia", "amigos", "amigo", "casa",
    "perro", "gato", "tigre", "leon", "lobo", "aguila", "caballo", "fuego", "agua", "tierra",
    "viento", "cielo", "luna", "sol", "noche", "dia", "verano", "invierno", "primavera", "otono",
    "cafe", "cerveza", "vino", "fiesta", "playa", "montana", "viaje", "coche", "moto", "bici",
    "ordenador", "portatil", "movil", "telefono", "correo", "trabajo", "oficina", "escuela", "colegio", "universidad",
    "ingenieria", "informatica", "proyecto", "sistema", "codigo", "datos", "servidor", "wifi", "router", "fibra",
    "dinero", "banco", "tarjeta", "cuenta", "numero", "nombre", "apellido", "ciudad", "pueblo", "calle",
    "felicidad", "libertad", "suerte", "vida", "mundo", "tiempo", "historia", "musica", "deporte", "salud",

    // Combinaciones típicas con números y símbolos
    "qwerty1234", "qwerty12345", "abc1234", "abc12345", "abcd1234", "abcdef", "abcdefg", "abcdefgh", "a1b2c3", "a1b2c3d4",
    "1a2b3c", "1a2b3c4d", "zxc123", "asd123", "qwe123", "qweasd", "qweasdzxc", "123qwe", "123asd", "123zxc",
    "1234qwer", "12345qwert", "qwer1234", "asdf123", "zxcv1234", "pass12345", "admin2024", "admin2025", "admin2026", "root2024",
    "root2025", "root2026", "user2024", "user2025", "user2026", "test2024", "test2025", "test2026", "madrid123", "barcelona123",
    "oviedo123", "asturias123", "espana123", "futbol123", "musica123", "verano2024", "verano2025", "verano2026", "invierno2026", "hola2024",
    "hola2025", "hola2026", "clave2024", "clave2025", "clave2026", "acceso123", "seguro123", "seguridad123", "sistema123", "internet123",
    "wifi1234", "wifi12345", "router123", "casa1234", "familia123", "amigos123", "perro123", "gato123", "dragon123", "shadow123",
    "master123", "super123", "superman1", "batman123", "pokemon123", "starwars1", "matrix123", "monkey123", "sunshine1", "princess1",
    "iloveyou1", "iloveyou2", "love123", "love1234", "tequiero1", "teamo123", "football1", "baseball1", "soccer123", "hockey123",
    "Qwerty123", "Qwerty123!", "Admin123!", "Pass1234", "Pass1234!", "Welcome1!", "Welcome123", "Hola1234", "Hola1234!", "Clave1234",
    "Abc12345", "Abc12345!", "Test1234", "Test1234!", "User1234", "Root1234", "P@ssw0rd1", "P@ssw0rd123", "Admin@123", "Pass@123"
];