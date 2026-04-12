import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class ChatbotScreen extends StatefulWidget {
  const ChatbotScreen({super.key});

  @override
  State<ChatbotScreen> createState() => _ChatbotScreenState();
}

class _ChatbotScreenState extends State<ChatbotScreen> {
  final TextEditingController _controller = TextEditingController();
  final ScrollController _scrollController = ScrollController();
  final List<Map<String, dynamic>> _messages = [
    {
      "message": "Hi! I'm your AI health assistant. I can help explain your vocal biomarker scores, translate clinical terms, or answer health-related questions.",
      "isAI": true,
    },
  ];

  void _handleSend() {
    if (_controller.text.trim().isEmpty) return;

    final userMessage = _controller.text;
    setState(() {
      _messages.add({"message": userMessage, "isAI": false});
      _controller.clear();
    });
    
    _scrollToBottom();

    // Simulate AI Response
    Future.delayed(const Duration(seconds: 1), () {
      String response = "I'm analyzing your query based on our latest medical AI models. Vocal biomarkers provide non-invasive insights into your neurological state.";
      
      final msg = userMessage.toLowerCase();
      if (msg.contains("tremor") || msg.contains("vibration")) {
        response = "A tremor score indicates micro-variations in your voice pitch (Jitter). In our analysis, a higher score might suggest vocal cord fatigue or neurological indicators that your doctor should review.";
      } else if (msg.contains("score") || msg.contains("health")) {
        response = "Your overall stability score is a composite of pitch regularity, breath support, and speech tempo. Scores above 80% indicate high biomarker stability.";
      } else if (msg.contains("improve") || msg.contains("better")) {
        response = "To maintain stable biomarkers, ensure proper hydration, avoid vocal strain before recordings, and maintain a consistent daily recording schedule for longitudinal tracking.";
      } else if (msg.contains("doctor") || msg.contains("aris")) {
        response = "Dr. James Aris has access to your full longitudinal reports. If you have specific concerns about a reading, I recommend using the 'Consult' feature to message him directly.";
      }

      if (mounted) {
        setState(() {
          _messages.add({"message": response, "isAI": true});
        });
        _scrollToBottom();
      }
    });
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;

    return Scaffold(
      backgroundColor: colorScheme.surface,
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: colorScheme.primary.withOpacity(0.1),
                shape: BoxShape.circle,
              ),
              child: Icon(Icons.auto_awesome_rounded, color: colorScheme.primary, size: 20),
            ),
            const SizedBox(width: 12),
            Text('GZ Health AI', style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.w800, fontSize: 18)),
          ],
        ),
      ),
      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              controller: _scrollController,
              padding: const EdgeInsets.all(20),
              itemCount: _messages.length,
              itemBuilder: (context, index) {
                final m = _messages[index];
                return _ChatBubble(
                  message: m['message'],
                  isAI: m['isAI'],
                );
              },
            ),
          ),
          _buildChatInput(),
        ],
      ),
    );
  }

  Widget _buildChatInput() {
    final colorScheme = Theme.of(context).colorScheme;
    return Container(
      padding: const EdgeInsets.fromLTRB(20, 16, 20, 40),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(color: const Color(0xFF2A3439).withOpacity(0.05), blurRadius: 20, offset: const Offset(0, -5))
        ],
      ),
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _controller,
              style: GoogleFonts.manrope(fontSize: 15),
              decoration: InputDecoration(
                hintText: 'Ask about your biomarkers...',
                hintStyle: GoogleFonts.manrope(color: Colors.grey, fontSize: 14),
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(16), borderSide: BorderSide.none),
                filled: true,
                fillColor: const Color(0xFFF6FAFE),
                contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
              ),
              onSubmitted: (_) => _handleSend(),
            ),
          ),
          const SizedBox(width: 12),
          Container(
            decoration: BoxDecoration(
              color: colorScheme.primary,
              borderRadius: BorderRadius.circular(14),
              boxShadow: [
                BoxShadow(color: colorScheme.primary.withOpacity(0.3), blurRadius: 10, offset: const Offset(0, 4))
              ],
            ),
            child: IconButton(
              onPressed: _handleSend,
              icon: const Icon(Icons.auto_fix_high_rounded, color: Colors.white, size: 20),
            ),
          ),
        ],
      ),
    );
  }
}

class _ChatBubble extends StatelessWidget {
  final String message;
  final bool isAI;

  const _ChatBubble({required this.message, required this.isAI});

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    return Align(
      alignment: isAI ? Alignment.centerLeft : Alignment.centerRight,
      child: Container(
        margin: const EdgeInsets.only(bottom: 16),
        padding: const EdgeInsets.all(16),
        constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.75),
        decoration: BoxDecoration(
          color: isAI ? Colors.white : colorScheme.primary,
          borderRadius: BorderRadius.only(
            topLeft: const Radius.circular(20),
            topRight: const Radius.circular(20),
            bottomLeft: Radius.circular(isAI ? 4 : 20),
            bottomRight: Radius.circular(isAI ? 20 : 4),
          ),
          boxShadow: [
            if (isAI) BoxShadow(color: const Color(0xFF2A3439).withOpacity(0.04), blurRadius: 20, offset: const Offset(0, 5))
          ],
          border: isAI ? Border.all(color: const Color(0xFFDAE4EB).withOpacity(0.5)) : null,
        ),
        child: Text(
          message,
          style: GoogleFonts.manrope(
            color: isAI ? const Color(0xFF2A3439) : Colors.white,
            fontSize: 15,
            height: 1.5,
            fontWeight: isAI ? FontWeight.w500 : FontWeight.w500,
          ),
        ),
      ),
    );
  }
}
