# =============================================================================
# TP 8 : Single Page App (AJAX) + Services Web REST
# Programmation Avancée (PRAVAN) - USTHB
# Service Web REST qui expose les opérations CRUD sur la table PERSON
#   GET    /api/persons       -> SELECT  (200)
#   POST   /api/persons       -> INSERT  (201)
#   PUT    /api/persons/<id>  -> UPDATE  (200)
#   DELETE /api/persons/<id>  -> DELETE  (204)
# + la route "/" qui retourne la page unique index.html (SPA)
# =============================================================================

# Importation des modules Flask nécessaires
#   - render_template : retourner la template index.html
#   - request         : lire les données envoyées dans le corps de la requête
#   - jsonify         : convertir des données Python en réponse JSON
#   - make_response   : construire une réponse HTTP avec un code de statut
from flask import Flask, render_template, request, jsonify, make_response

# Importation du connecteur Flask_MySQL
from flaskext.mysql import MySQL

# Création de l'application Flask
app = Flask(__name__)

# Création de l'objet MySQL
mysql = MySQL()

# Paramètres de connexion au serveur SGBD MySQL
app.config['MYSQL_DATABASE_HOST'] = 'localhost'      # Hôte du serveur MySQL
app.config['MYSQL_DATABASE_PORT'] = 3306             # Port d'écoute de MySQL
app.config['MYSQL_DATABASE_USER'] = 'root'           # Utilisateur
app.config['MYSQL_DATABASE_PASSWORD'] = 'pass_root'  # Mot de passe
app.config['MYSQL_DATABASE_DB'] = 'db_persons'       # Base de données

# Initialisation du connecteur avec notre application
mysql.init_app(app)


# -----------------------------------------------------------------------------
# Route "/" : retourne la page unique de l'application (SPA)
# -----------------------------------------------------------------------------
@app.route('/')
def index():
    return render_template('index.html')


# -----------------------------------------------------------------------------
# Endpoint de CONSULTATION : GET /api/persons
# -----------------------------------------------------------------------------
@app.route('/api/persons', methods=["GET"])
def selectPersons():
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL SELECT
    cursor.execute("SELECT id, nom, prenom, points from PERSON")

    # Préparer le fichier JSON
    data = cursor.fetchall()
    # Noms des colonnes (id, nom, prenom, points) récupérés depuis le curseur
    row_headers = [x[0] for x in cursor.description]

    cursor.close()

    # Transformer chaque ligne en dictionnaire {colonne: valeur}
    json_data = []
    for result in data:
        json_data.append(dict(zip(row_headers, result)))

    # Envoi des données sous format JSON
    # from flask import jsonify
    # from flask import make_response
    return make_response(jsonify(json_data), 200)


# -----------------------------------------------------------------------------
# Endpoint d'INSERTION : POST /api/persons
# -----------------------------------------------------------------------------
@app.route('/api/persons', methods=["POST"])
def insertPerson():
    # Récupération des données du formulaire
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Récupérer le max ID
    cursor.execute("SELECT max(id) from PERSON")
    max_ID = cursor.fetchall()[0][0]
    # Le nouvel id vaut le dernier id + 1
    new_ID = str(max_ID + 1)

    # Requête SQL INSERT
    req = "INSERT INTO person VALUES("+new_ID+', "'+nom+'", "'+prenom+'",'+points+')'

    cursor.execute(req)
    # On confirme notre requête
    conn.commit()
    cursor.close()

    # Je peux retourner le ID de la personne créée
    json_data = [{'id': int(new_ID)}]

    return make_response(jsonify(json_data), 201)


# -----------------------------------------------------------------------------
# Endpoint de MISE A JOUR : PUT /api/persons/<id>
# -----------------------------------------------------------------------------
@app.route('/api/persons/<string:id>', methods=["PUT"])
def updatePerson(id):
    # Récupération des données du formulaire
    nom = request.form["valNom"]
    prenom = request.form["valPrenom"]
    points = request.form["valPoints"]

    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL UPDATE
    cursor.execute("UPDATE person set "
                   ' nom="'+nom+'"'
                   ', prenom="'+prenom+'"'
                   ', points='+points+
                   ' where id='+id)
    # On confirme notre requête
    conn.commit()
    cursor.close()

    return make_response("Record updated", 200)


# -----------------------------------------------------------------------------
# Endpoint de SUPPRESSION : DELETE /api/persons/<id>
# -----------------------------------------------------------------------------
@app.route('/api/persons/<string:id>', methods=["DELETE"])
def deletePerson(id):
    # Connexion à la BD
    conn = mysql.connect()
    cursor = conn.cursor()

    # Requête SQL DELETE
    cursor.execute("DELETE FROM person where id="+id)
    conn.commit()
    cursor.close()

    return make_response("Record deleted", 204)


# Lancement du serveur Flask sur le port 5000
if __name__ == '__main__':
    app.run(port=5000, debug=True)
