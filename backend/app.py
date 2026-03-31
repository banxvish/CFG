from flask import Flask, request, jsonify
from flask_cors import CORS
from grammar_logic import parse_grammar, generate_parse_trees

app = Flask(__name__)
CORS(app)

@app.route('/parse', methods=['POST'])
def parse():
    data = request.json
    grammar_text = data.get('grammar')
    test_string = data.get('string')
    
    if not grammar_text or not test_string:
        return jsonify({'error': 'Missing grammar or test string'}), 400

    try:
        result = generate_parse_trees(grammar_text, test_string)
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
