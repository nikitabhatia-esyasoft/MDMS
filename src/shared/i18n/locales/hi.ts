import hiAdditional from "./hiAdditional";

const hi: Record<string, string> = {
  Dashboard: "डैशबोर्ड",
  "Consumer Portal": "उपभोक्ता पोर्टल",
  "Zone Administration": "क्षेत्र प्रशासन",
  "Enterprise Administration": "उद्यम प्रशासन",
  "Bills & Payments": "बिल और भुगतान",
  "Meter Data": "मीटर डेटा",
  "Meter Management": "मीटर प्रबंधन",
  "User Management": "उपयोगकर्ता प्रबंधन",
  "User & Role Management": "उपयोगकर्ता और भूमिका प्रबंधन",
  "Zone Management": "क्षेत्र प्रबंधन",
  "Reports & Analytics": "रिपोर्ट और विश्लेषण",
  "Audit Logs": "ऑडिट लॉग",
  Alerts: "अलर्ट",
  Settings: "सेटिंग्स",
  Profile: "प्रोफ़ाइल",
  "My Profile": "मेरी प्रोफ़ाइल",
  Security: "सुरक्षा",
  Notifications: "सूचनाएँ",
  "Notification preferences": "सूचना प्राथमिकताएँ",
  Logout: "लॉग आउट",
  Language: "भाषा",
  English: "अंग्रेज़ी",
  Hindi: "हिन्दी",
  "Dark mode": "डार्क मोड",
  "Light mode": "लाइट मोड",
  "Switch to dark mode": "डार्क मोड चालू करें",
  "Switch to light mode": "लाइट मोड चालू करें",
  "Toggle sidebar": "साइडबार खोलें या बंद करें",
  "Profile menu": "प्रोफ़ाइल मेनू",

  "Consumer Dashboard": "उपभोक्ता डैशबोर्ड",
  "Zone Dashboard": "क्षेत्र डैशबोर्ड",
  "Enterprise Dashboard": "उद्यम डैशबोर्ड",
  "Enterprise Alerts": "उद्यम अलर्ट",
  "Zone Alerts": "क्षेत्र अलर्ट",
  "Settings & Configuration": "सेटिंग्स और कॉन्फ़िगरेशन",
  "Meter Details": "मीटर विवरण",
  "Bill Details": "बिल विवरण",
  "Zone Details": "क्षेत्र विवरण",
  "Account status": "खाते की स्थिति",
  "Consumption overview": "खपत का अवलोकन",
  "Consumption trend": "खपत का रुझान",
  "Electricity consumption": "बिजली की खपत",
  "Consumption by zone": "क्षेत्रवार खपत",
  "Monthly consumption by zone": "क्षेत्रवार मासिक खपत",
  "Average weekly consumption by zone": "क्षेत्रवार औसत साप्ताहिक खपत",
  "Recent critical alerts": "हाल के गंभीर अलर्ट",
  "Zone map": "क्षेत्र मानचित्र",
  "Total zones": "कुल क्षेत्र",
  "Active zones": "सक्रिय क्षेत्र",
  "Total meters": "कुल मीटर",
  "Active meters": "सक्रिय मीटर",
  "Total users": "कुल उपयोगकर्ता",
  "Active users": "सक्रिय उपयोगकर्ता",
  "Total customers": "कुल ग्राहक",
  "Active customers": "सक्रिय ग्राहक",
  Customers: "ग्राहक",
  "Open alerts": "खुले अलर्ट",
  "Critical alerts": "गंभीर अलर्ट",
  "Average consumption": "औसत खपत",
  "Monthly consumption": "मासिक खपत",
  "Latest bill": "नवीनतम बिल",
  "Outstanding amount": "बकाया राशि",
  "Last payment": "अंतिम भुगतान",
  "Assigned administrator": "नियुक्त प्रशासक",

  Add: "जोड़ें",
  Edit: "संपादित करें",
  Delete: "हटाएँ",
  Save: "सहेजें",
  "Save changes": "परिवर्तन सहेजें",
  "Save settings": "सेटिंग्स सहेजें",
  Cancel: "रद्द करें",
  Confirm: "पुष्टि करें",
  Close: "बंद करें",
  Refresh: "रीफ़्रेश करें",
  Retry: "पुनः प्रयास करें",
  "Try again": "फिर प्रयास करें",
  Reset: "रीसेट करें",
  "Clear filters": "फ़िल्टर हटाएँ",
  Search: "खोजें",
  "Search...": "खोजें...",
  "Search meters": "मीटर खोजें",
  "Search users": "उपयोगकर्ता खोजें",
  "Search customers": "ग्राहक खोजें",
  "Search zones": "क्षेत्र खोजें",
  View: "देखें",
  "View details": "विवरण देखें",
  "View all": "सभी देखें",
  Back: "वापस",
  "Back to zones": "क्षेत्रों पर वापस जाएँ",
  "Back to meters": "मीटर पर वापस जाएँ",
  "Add zone": "क्षेत्र जोड़ें",
  "Edit zone": "क्षेत्र संपादित करें",
  "Add meter": "मीटर जोड़ें",
  "Edit meter": "मीटर संपादित करें",
  "Add customer": "ग्राहक जोड़ें",
  "Edit customer": "ग्राहक संपादित करें",
  "Edit user": "उपयोगकर्ता संपादित करें",
  Activate: "सक्रिय करें",
  Deactivate: "निष्क्रिय करें",
  "Activate zone": "क्षेत्र सक्रिय करें",
  "Deactivate zone": "क्षेत्र निष्क्रिय करें",
  "Activate meter": "मीटर सक्रिय करें",
  "Deactivate meter": "मीटर निष्क्रिय करें",
  "Activate user": "उपयोगकर्ता सक्रिय करें",
  "Deactivate user": "उपयोगकर्ता निष्क्रिय करें",
  "Activate customer": "ग्राहक सक्रिय करें",
  "Deactivate customer": "ग्राहक निष्क्रिय करें",
  "Deactivate selected": "चयनित मीटर निष्क्रिय करें",
  "Import CSV": "CSV आयात करें",
  "Export CSV": "CSV निर्यात करें",
  "Export PDF": "PDF निर्यात करें",
  "Download PDF": "PDF डाउनलोड करें",
  "Download template": "टेम्पलेट डाउनलोड करें",
  Preview: "पूर्वावलोकन",
  "Confirm import": "आयात की पुष्टि करें",
  Print: "प्रिंट करें",
  "Generate report": "रिपोर्ट बनाएँ",
  "Mark as read": "पढ़ा हुआ चिह्नित करें",
  "Mark all as read": "सभी को पढ़ा हुआ चिह्नित करें",
  "View all notifications": "सभी सूचनाएँ देखें",
  "View operational alerts": "संचालन अलर्ट देखें",
  Resolve: "समाधान करें",
  "Resolve alert": "अलर्ट का समाधान करें",
  "Pay now": "अभी भुगतान करें",

  ID: "आईडी",
  Name: "नाम",
  User: "उपयोगकर्ता",
  "User ID": "उपयोगकर्ता आईडी",
  Customer: "ग्राहक",
  "Customer ID": "ग्राहक आईडी",
  Consumer: "उपभोक्ता",
  Email: "ईमेल",
  "Email address": "ईमेल पता",
  Phone: "फ़ोन",
  "Phone number": "फ़ोन नंबर",
  Role: "भूमिका",
  Zone: "क्षेत्र",
  "Zone ID": "क्षेत्र आईडी",
  "Zone name": "क्षेत्र का नाम",
  "Zone Administrator": "क्षेत्र प्रशासक",
  "Enterprise Administrator": "उद्यम प्रशासक",
  "Assigned admin": "नियुक्त प्रशासक",
  "Administrator name": "प्रशासक का नाम",
  "Administrator email": "प्रशासक का ईमेल",
  "Administrator phone": "प्रशासक का फ़ोन",
  Meter: "मीटर",
  "Meter ID": "मीटर आईडी",
  "Meter number": "मीटर नंबर",
  Owner: "स्वामी",
  "Owner ID": "स्वामी आईडी",
  Address: "पता",
  Location: "स्थान",
  Pincode: "पिन कोड",
  Description: "विवरण",
  Latitude: "अक्षांश",
  Longitude: "देशांतर",
  Status: "स्थिति",
  Severity: "गंभीरता",
  Alert: "अलर्ट",
  Date: "तारीख",
  "Date (UTC)": "तारीख (UTC)",
  Time: "समय",
  Period: "अवधि",
  "Start date": "प्रारंभ तिथि",
  "End date": "अंतिम तिथि",
  "From date": "प्रारंभ तिथि",
  "To date": "अंतिम तिथि",
  "Installed date": "स्थापना तिथि",
  "Installation date": "स्थापना तिथि",
  "Tariff category": "टैरिफ श्रेणी",
  "Tariff rate": "टैरिफ दर",
  Residential: "आवासीय",
  Commercial: "व्यावसायिक",
  Consumption: "खपत",
  "Consumption (kWh)": "खपत (kWh)",
  Reading: "रीडिंग",
  "Last reading": "अंतिम रीडिंग",
  "Last synced": "अंतिम सिंक",
  Bill: "बिल",
  Bills: "बिल",
  "Bill ID": "बिल आईडी",
  "Bill number": "बिल नंबर",
  "Billing period": "बिलिंग अवधि",
  Amount: "राशि",
  "Due date": "देय तिथि",
  "Paid date": "भुगतान तिथि",
  "Payment date": "भुगतान तिथि",
  Actions: "कार्रवाइयाँ",
  Action: "कार्रवाई",
  Resource: "संसाधन",
  "Log ID": "लॉग आईडी",
  Timestamp: "समय-मुद्रा",
  "Timestamp (UTC)": "समय-मुद्रा (UTC)",
  Result: "परिणाम",
  "Snapshot year": "चयनित वर्ष",

  All: "सभी",
  "All zones": "सभी क्षेत्र",
  "All meters": "सभी मीटर",
  "All statuses": "सभी स्थितियाँ",
  "All severities": "सभी गंभीरताएँ",
  "All roles": "सभी भूमिकाएँ",
  Active: "सक्रिय",
  Inactive: "निष्क्रिय",
  Deactivated: "निष्क्रिय",
  Open: "खुला",
  Resolved: "समाधान हुआ",
  Acknowledged: "स्वीकृत",
  High: "उच्च",
  Medium: "मध्यम",
  Low: "निम्न",
  Critical: "गंभीर",
  Warning: "चेतावनी",
  Info: "जानकारी",
  Pending: "लंबित",
  Paid: "भुगतान किया गया",
  Overdue: "अतिदेय",
  Success: "सफल",
  Failed: "विफल",
  Read: "पढ़ा हुआ",
  Unread: "अपठित",
  Day: "दिन",
  Week: "सप्ताह",
  Month: "महीना",
  Year: "वर्ष",
  "Current period": "वर्तमान अवधि",
  "Previous period": "पिछली अवधि",
  "Chart time range": "चार्ट की समय अवधि",
  "Page sections": "पृष्ठ के अनुभाग",
  "Rows per page": "प्रति पृष्ठ पंक्तियाँ",
  "Previous page": "पिछला पृष्ठ",
  "Next page": "अगला पृष्ठ",
  "Showing {{start}}–{{end}} of {{total}}":
    "कुल {{total}} में से {{start}}–{{end}}",
  "{{size}} / page": "{{size}} / पृष्ठ",

  "Loading...": "लोड हो रहा है...",
  "Loading MDMS...": "MDMS लोड हो रहा है...",
  "Loading chart...": "चार्ट लोड हो रहा है...",
  "Loading data...": "डेटा लोड हो रहा है...",
  "Loading consumption data...": "खपत डेटा लोड हो रहा है...",
  "Restoring your session...": "आपका सत्र पुनर्स्थापित हो रहा है...",
  "No data available": "कोई डेटा उपलब्ध नहीं है",
  "There is nothing to display.": "दिखाने के लिए कुछ नहीं है।",
  "No results found": "कोई परिणाम नहीं मिला",
  "No notifications": "कोई सूचना नहीं है",
  "No critical alerts": "कोई गंभीर अलर्ट नहीं है",
  "No chart data": "चार्ट डेटा उपलब्ध नहीं है",
  "Unable to load chart": "चार्ट लोड नहीं हो सका",
  "No readings are available for this period.":
    "इस अवधि के लिए कोई रीडिंग उपलब्ध नहीं है।",
  "Confirm action": "कार्रवाई की पुष्टि करें",
  "Select an option": "एक विकल्प चुनें",

  "Email notifications": "ईमेल सूचनाएँ",
  "SMS notifications": "SMS सूचनाएँ",
  "Notification settings": "सूचना सेटिंग्स",
  "Personal information": "व्यक्तिगत जानकारी",
  "Account information": "खाते की जानकारी",
  "Change password": "पासवर्ड बदलें",
  "Current password": "वर्तमान पासवर्ड",
  "New password": "नया पासवर्ड",
  "Confirm password": "पासवर्ड की पुष्टि करें",
  "Data retention (months)": "डेटा संग्रह अवधि (महीने)",
  "Audit log retention (months)": "ऑडिट लॉग संग्रह अवधि (महीने)",
  "Auto-logout (minutes)": "स्वचालित लॉग आउट (मिनट)",
  "Password reset expiry (minutes)": "पासवर्ड रीसेट की वैधता (मिनट)",
  "Time zone": "समय क्षेत्र",
  "Currency code": "मुद्रा कोड",
  "High consumption threshold": "उच्च खपत सीमा",
  "Low consumption threshold": "निम्न खपत सीमा",
  "Abnormal reading frequency": "असामान्य रीडिंग की आवृत्ति",
  "Inactive meter days": "मीटर निष्क्रियता के दिन",

  "Welcome back": "आपका स्वागत है",
  "Sign in to your MDMS account.": "अपने MDMS खाते में साइन इन करें।",
  "Sign in": "साइन इन करें",
  "Sign in again": "फिर से साइन इन करें",
  Password: "पासवर्ड",
  "Remember me": "मुझे याद रखें",
  "Forgot password?": "पासवर्ड भूल गए?",
  "Enter your email": "अपना ईमेल दर्ज करें",
  "Enter your password": "अपना पासवर्ड दर्ज करें",
  "Enter new password": "नया पासवर्ड दर्ज करें",
  "Confirm new password": "नए पासवर्ड की पुष्टि करें",
  "Show password": "पासवर्ड दिखाएँ",
  "Hide password": "पासवर्ड छिपाएँ",
  "Reset password": "पासवर्ड रीसेट करें",
  "Send reset link": "रीसेट लिंक भेजें",
  "Back to login": "लॉगिन पर वापस जाएँ",
  "Check your email": "अपना ईमेल देखें",
  "Reset request submitted": "रीसेट अनुरोध भेजा गया",
  "Resend email": "ईमेल फिर से भेजें",
  "Change email address": "ईमेल पता बदलें",
  "Invalid reset link": "अमान्य रीसेट लिंक",
  "Request another link": "दूसरा लिंक माँगें",
  "Request a new password reset link.": "नया पासवर्ड रीसेट लिंक माँगें।",
  "Create a new password for your account.":
    "अपने खाते के लिए नया पासवर्ड बनाएँ।",
  "Enter your registered email address to request a password reset.":
    "पासवर्ड रीसेट करने के लिए अपना पंजीकृत ईमेल पता दर्ज करें।",
  "Energy Management": "ऊर्जा प्रबंधन",
  "Smarter energy.": "स्मार्ट ऊर्जा।",
  "Better decisions.": "बेहतर निर्णय।",
  "Monitor electricity consumption, manage meters and simplify energy operations.":
    "बिजली की खपत की निगरानी करें, मीटर प्रबंधित करें और ऊर्जा संचालन सरल बनाएँ।",
  "Meter monitoring": "मीटर निगरानी",
  "Consumption analytics": "खपत विश्लेषण",
  "Centralized management": "केंद्रीकृत प्रबंधन",
  "Meter Data Management System": "मीटर डेटा प्रबंधन प्रणाली",
  "Phase 2": "चरण 2",
  "© 2026 MDMS. All rights reserved.": "© 2026 MDMS. सर्वाधिकार सुरक्षित।",
  "8 to 128 characters": "8 से 128 अक्षर",
  "One uppercase letter": "एक बड़ा अंग्रेज़ी अक्षर",
  "One lowercase letter": "एक छोटा अंग्रेज़ी अक्षर",
  "One number": "एक अंक",
  "One special character": "एक विशेष चिह्न",
  "Passwords do not match": "पासवर्ड मेल नहीं खाते",
  "Unable to sign in.": "साइन इन नहीं हो सका।",

  "Access denied": "प्रवेश अस्वीकृत",
  "Session expired": "सत्र समाप्त",
  "Page not found": "पृष्ठ नहीं मिला",
  "Server error": "सर्वर त्रुटि",
  Maintenance: "रखरखाव",
  "Go to dashboard": "डैशबोर्ड पर जाएँ",
  "Your session has ended due to inactivity, token expiration or a change to your account. Please sign in again to continue.":
    "निष्क्रियता, टोकन की समाप्ति या खाते में बदलाव के कारण आपका सत्र समाप्त हो गया है। जारी रखने के लिए फिर से साइन इन करें।",

  "Monitor the meter network across all zones.":
    "सभी क्षेत्रों के मीटर नेटवर्क की निगरानी करें।",
  "Browse service zones and their assigned administrators.":
    "सेवा क्षेत्रों और उनके नियुक्त प्रशासकों को देखें।",
  "Compare electricity consumption across zones.":
    "विभिन्न क्षेत्रों की बिजली खपत की तुलना करें।",
  "Inspect meters and monthly consumption across the network.":
    "नेटवर्क के मीटर और मासिक खपत देखें।",
  "Review recorded actions and their outcomes.":
    "दर्ज कार्रवाइयों और उनके परिणामों की समीक्षा करें।",
  "Review administrators, consumers, and account status.":
    "प्रशासकों, उपभोक्ताओं और खातों की स्थिति देखें।",
  "Review meter alerts across every zone.":
    "सभी क्षेत्रों के मीटर अलर्ट की समीक्षा करें।",
  "Review organisation-wide policies and default preferences.":
    "संगठन की नीतियों और डिफ़ॉल्ट प्राथमिकताओं की समीक्षा करें।",
  "Manage your personal information and account preferences.":
    "अपनी व्यक्तिगत जानकारी और खाते की प्राथमिकताएँ प्रबंधित करें।",
  "Customer created successfully.": "ग्राहक सफलतापूर्वक बनाया गया।",

  "Customer updated successfully.": "ग्राहक की जानकारी सफलतापूर्वक अपडेट हुई।",

  "Meter created successfully.": "मीटर सफलतापूर्वक बनाया गया।",

  "Meter updated successfully.": "मीटर सफलतापूर्वक अपडेट हुआ।",

  "Zone updated successfully.": "क्षेत्र सफलतापूर्वक अपडेट हुआ।",

  "User updated successfully.": "उपयोगकर्ता सफलतापूर्वक अपडेट हुआ।",

  "Settings saved successfully.": "सेटिंग्स सफलतापूर्वक सहेजी गईं।",

  "Password changed successfully.": "पासवर्ड सफलतापूर्वक बदला गया।",

  "Password reset successfully. Please sign in.":
    "पासवर्ड सफलतापूर्वक रीसेट हुआ। कृपया साइन इन करें।",

  "Your session has expired. Please sign in again.":
    "आपका सत्र समाप्त हो गया है। कृपया फिर से साइन इन करें।",

  "Loading records...": "रिकॉर्ड लोड हो रहे हैं...",

  "Unable to load records": "रिकॉर्ड लोड नहीं हो सके।",

  "Search records": "रिकॉर्ड खोजें",

  "Select all rows on this page": "इस पृष्ठ की सभी पंक्तियाँ चुनें",

  "Close dialog": "डायलॉग बंद करें",

  "Dismiss notification": "सूचना हटाएँ",

  "Select reporting period": "रिपोर्ट की अवधि चुनें",

  "Unable to load preferences. Refresh the page to retry.":
    "प्राथमिकताएँ लोड नहीं हो सकीं। पुनः प्रयास करने के लिए पृष्ठ रीफ़्रेश करें।",

  "Unable to save preferences.": "प्राथमिकताएँ सहेजी नहीं जा सकीं।",

  Theme: "थीम",

  System: "सिस्टम",

  Appearance: "दिखावट",

  "Personal preferences": "व्यक्तिगत प्राथमिकताएँ",

  "Zone consumption heatmap": "क्षेत्रवार खपत हीटमैप",

  "Total consumption": "कुल खपत",

  Total: "कुल",

  "Highest consuming zone": "सबसे अधिक खपत वाला क्षेत्र",

  "Zones with readings": "रीडिंग वाले क्षेत्र",

  "No readings": "कोई रीडिंग नहीं",

  Readings: "रीडिंग",

  "Zero consumption": "शून्य खपत",

  "Loading heatmap...": "हीटमैप लोड हो रहा है...",

  "Unable to load heatmap": "हीटमैप लोड नहीं हो सका",

  "No zones available": "कोई क्षेत्र उपलब्ध नहीं है",

  "Hover or select a cell to view consumption details.":
    "खपत का विवरण देखने के लिए किसी सेल पर जाएँ या उसे चुनें।",

  "Test SMS delivery": "एसएमएस वितरण का परीक्षण",

  "Send test SMS": "परीक्षण एसएमएस भेजें",

  "Enable and save SMS notifications, then send a test message to your registered mobile number.":
    "एसएमएस सूचनाएँ सक्षम करके सहेजें, फिर अपने पंजीकृत मोबाइल नंबर पर परीक्षण संदेश भेजें।",

  "SMS notifications require an enabled gateway and an approved mobile number.":
    "एसएमएस सूचनाओं के लिए सक्रिय गेटवे और अनुमोदित मोबाइल नंबर आवश्यक हैं।",

  "SMS gateway is disabled.": "एसएमएस गेटवे निष्क्रिय है।",

  "SMS gateway is not configured.": "एसएमएस गेटवे कॉन्फ़िगर नहीं है।",

  "SMS test recipient is not configured.":
    "परीक्षण एसएमएस प्राप्तकर्ता कॉन्फ़िगर नहीं है।",

  "Account is not eligible for SMS.": "यह खाता एसएमएस के लिए पात्र नहीं है।",

  "Enable and save SMS notifications first.":
    "पहले एसएमएस सूचनाएँ सक्षम करके सहेजें।",

  "Update your profile with a valid Indian mobile number.":
    "अपनी प्रोफ़ाइल में एक वैध भारतीय मोबाइल नंबर दर्ज करें।",

  "This phone number is not approved for SMS testing.":
    "यह मोबाइल नंबर एसएमएस परीक्षण के लिए अनुमोदित नहीं है।",

  "Wait one minute before requesting another SMS.":
    "दूसरा एसएमएस भेजने से पहले एक मिनट प्रतीक्षा करें।",

  "MDMS daily SMS limit reached.": "MDMS की दैनिक एसएमएस सीमा पूरी हो गई है।",

  "SMS gateway message limit reached.":
    "एसएमएस गेटवे की संदेश सीमा पूरी हो गई है।",

  "SMS gateway authentication failed.": "एसएमएस गेटवे प्रमाणीकरण विफल रहा।",

  "SMS gateway rejected the request.":
    "एसएमएस गेटवे ने अनुरोध अस्वीकार कर दिया।",

  "SMS queued successfully. Check your phone.":
    "एसएमएस कतार में जोड़ दिया गया है। अपना मोबाइल देखें।",

  "SMS acceptance could not be confirmed.":
    "एसएमएस अनुरोध की स्वीकृति की पुष्टि नहीं हो सकी।",

  "SMS delivery log could not be updated.":
    "एसएमएस वितरण लॉग अपडेट नहीं हो सका।",

  "Unable to request test SMS.": "परीक्षण एसएमएस का अनुरोध नहीं किया जा सका।",
};

export default { ...hi, ...hiAdditional };
