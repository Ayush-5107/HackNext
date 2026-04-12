import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';

class ApiService {
  // IMPORTANT: 
  // 1. Use your PC's IP (e.g., '192.168.1.XX') for Physical Devices
  // 2. Ensure your Phone and PC are on the SAME Wi-Fi network.
  // 3. Start backend with: python -m uvicorn main:app --host 0.0.0.0 --port 8000
  static const String baseUrl = 'http://10.213.186.166:8000'; 
  static const Duration timeout = Duration(seconds: 45);

  Future<Map<String, dynamic>> login({required String email, required String password, required String role}) async {
    try {
      if (role == 'patient') {
        final response = await http.get(Uri.parse('$baseUrl/patients/')).timeout(timeout);
        if (response.statusCode == 200) {
          final List<dynamic> patients = jsonDecode(response.body);
          final patient = patients.firstWhere(
            (p) => p['email'] == email,
            orElse: () => throw Exception('Patient not found in database.'),
          );
          return patient;
        } else {
          throw Exception('Medical server error.');
        }
      } else {
        return {
          'id': 1,
          'name': 'Dr. James Aris',
          'email': email,
          'role': 'doctor',
          'specialization': 'Neurologist'
        };
      }
    } catch (e) {
      throw Exception('Connection failed. Server might be down or IP is wrong.');
    }
  }

  Future<Map<String, dynamic>> getPatient(int id) async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/patients/$id')).timeout(timeout);
      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      }
      throw Exception('Patient not found');
    } catch (e) {
      throw Exception('Failed to fetch patient data.');
    }
  }

  Future<Map<String, dynamic>> createPatient({
    required String name,
    required String email,
    required List<String> conditions,
    String? medicationName,
    String? medicationStartDate,
  }) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/patients/'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'name': name,
          'email': email,
          'tracked_conditions': conditions,
          'medication_name': medicationName,
          'medication_start_date': medicationStartDate,
        }),
      ).timeout(timeout);

      if (response.statusCode == 200 || response.statusCode == 201) {
        return jsonDecode(response.body);
      } else {
        throw Exception('Failed to create patient account.');
      }
    } catch (e) {
      throw Exception('Network error during registration.');
    }
  }

  Future<List<dynamic>> listPatients() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/patients/')).timeout(timeout);
      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  Future<Map<String, dynamic>> uploadAudio({
    required int patientId,
    required String filePath,
  }) async {
    try {
      var request = http.MultipartRequest(
        'POST',
        Uri.parse('$baseUrl/patients/$patientId/upload-audio'),
      );

      request.files.add(
        await http.MultipartFile.fromPath(
          'file',
          filePath,
          contentType: MediaType('audio', 'm4a'),
        ),
      );

      final streamedResponse = await request.send().timeout(const Duration(seconds: 90));
      final response = await http.Response.fromStream(streamedResponse);

      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      } else {
        throw Exception('AI Analysis failed.');
      }
    } catch (e) {
      throw Exception('Vocal processing error: Check your connection.');
    }
  }

  Future<List<dynamic>> getHistory(int patientId) async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/patients/$patientId/history')).timeout(timeout);
      return response.statusCode == 200 ? jsonDecode(response.body) : [];
    } catch (e) {
      return [];
    }
  }

  Future<Map<String, dynamic>> getRecordDetail(int recordId) async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/records/$recordId')).timeout(timeout);
      if (response.statusCode == 200) return jsonDecode(response.body);
      throw Exception('Not found');
    } catch (e) {
      throw Exception('Sync failed');
    }
  }
}
