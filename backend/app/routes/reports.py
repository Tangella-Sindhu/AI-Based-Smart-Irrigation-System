from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Field, PredictionHistory
from app.auth import get_current_user

from io import BytesIO, StringIO
from datetime import datetime, timedelta
import csv
from urllib.parse import unquote

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import (
    getSampleStyleSheet,
    ParagraphStyle,
)
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont


# ============================================================
# UNICODE FONT FOR MULTILINGUAL PDF REPORTS
# ============================================================

NIRMALA_FONT = "Nirmala"
NIRMALA_FONT_PATH = "C:/Windows/Fonts/Nirmala.ttc"

try:
    pdfmetrics.registerFont(
        TTFont(
            NIRMALA_FONT,
            NIRMALA_FONT_PATH,
            subfontIndex=0,
        )
    )
except Exception as e:
    print(f"Warning: Could not load Nirmala Unicode font: {e}")

from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


# ============================================================
# REPORT TRANSLATIONS
# ============================================================

REPORT_TRANSLATIONS = {
    "English": {
        "system": "SmartIrrigation",
        "report": "Field Irrigation Report",
        "field_information": "Field Information",
        "field_id": "Field ID",
        "field_name": "Field Name",
        "crop": "Crop",
        "area": "Area",
        "area_acres": "Area (Acres)",
        "soil": "Soil",
        "soil_moisture": "Soil Moisture",
        "sowing_date": "Sowing Date",
        "mulching_used": "Mulching Used",
        "last_irrigation": "Last Irrigation",
        "last_irrigation_mm": "Last Irrigation (mm)",
        "soil_ph": "Soil pH",
        "water_source": "Water Source",
        "irrigation_method": "Irrigation Method",
        "status": "Status",
        "state": "State",
        "district": "District",
        "village": "Village",
        "prediction_history": "Prediction History - Last 7 Days",
        "irrigation_prediction_history": "Irrigation Prediction History - Last 7 Days",
        "prediction_id": "Prediction ID",
        "date_time": "Date & Time",
        "irrigation": "Irrigation",
        "irrigation_needed": "Irrigation Needed",
        "water_required_litres": "Water Required (Litres)",
        "water_l": "Water (L)",
        "confidence": "Confidence (%)",
        "total_water": "Total Water Recommended (Litres)",
        "irrigation_summary": "Irrigation Summary",
        "required_records": "Irrigation Required Records",
        "total_water_recommended": "Total Water Recommended",
        "generated_on": "Generated on",
        "not_available": "Not available",
        "no_records": "No records",
        "yes": "Yes",
        "no": "No",
        "active": "Active",
        "not_applicable": "N/A",
        "footer": "This report is generated from the SmartIrrigation prediction and field records.",
    },

    "Hindi": {
        "system": "एआई सिंचाई प्रबंधन प्रणाली",
        "report": "खेत सिंचाई रिपोर्ट",
        "field_information": "खेत की जानकारी",
        "field_id": "खेत आईडी",
        "field_name": "खेत का नाम",
        "crop": "फसल",
        "area": "क्षेत्रफल",
        "area_acres": "क्षेत्रफल (एकड़)",
        "soil": "मिट्टी",
        "soil_moisture": "मिट्टी की नमी",
        "sowing_date": "बुवाई की तारीख",
        "mulching_used": "मल्चिंग का उपयोग",
        "last_irrigation": "पिछली सिंचाई",
        "last_irrigation_mm": "पिछली सिंचाई (मिमी)",
        "soil_ph": "मिट्टी का pH",
        "water_source": "जल स्रोत",
        "irrigation_method": "सिंचाई विधि",
        "status": "स्थिति",
        "state": "राज्य",
        "district": "जिला",
        "village": "गांव",
        "prediction_history": "पूर्वानुमान इतिहास - पिछले 7 दिन",
        "irrigation_prediction_history": "सिंचाई पूर्वानुमान इतिहास - पिछले 7 दिन",
        "prediction_id": "पूर्वानुमान आईडी",
        "date_time": "दिनांक और समय",
        "irrigation": "सिंचाई",
        "irrigation_needed": "सिंचाई आवश्यक",
        "water_required_litres": "आवश्यक पानी (लीटर)",
        "water_l": "पानी (लीटर)",
        "confidence": "विश्वसनीयता (%)",
        "total_water": "कुल अनुशंसित पानी (लीटर)",
        "irrigation_summary": "सिंचाई सारांश",
        "required_records": "सिंचाई आवश्यक रिकॉर्ड",
        "total_water_recommended": "कुल अनुशंसित पानी",
        "generated_on": "निर्माण समय",
        "not_available": "उपलब्ध नहीं",
        "no_records": "कोई रिकॉर्ड नहीं",
        "yes": "हाँ",
        "no": "नहीं",
        "active": "सक्रिय",
        "not_applicable": "लागू नहीं",
        "footer": "यह रिपोर्ट एआई सिंचाई प्रबंधन प्रणाली के पूर्वानुमान और खेत के रिकॉर्ड से तैयार की गई है।",
    },

    "Telugu": {
        "system": "AI నీటిపారుదల నిర్వహణ వ్యవస్థ",
        "report": "పొలం నీటిపారుదల నివేదిక",
        "field_information": "పొలం సమాచారం",
        "field_id": "పొలం ID",
        "field_name": "పొలం పేరు",
        "crop": "పంట",
        "area": "విస్తీర్ణం",
        "area_acres": "విస్తీర్ణం (ఎకరాలు)",
        "soil": "నేల",
        "soil_moisture": "నేల తేమ",
        "sowing_date": "విత్తే తేదీ",
        "mulching_used": "మల్చింగ్ ఉపయోగం",
        "last_irrigation": "చివరి నీటిపారుదల",
        "last_irrigation_mm": "చివరి నీటిపారుదల (మి.మీ.)",
        "soil_ph": "నేల pH",
        "water_source": "నీటి వనరు",
        "irrigation_method": "నీటిపారుదల విధానం",
        "status": "స్థితి",
        "state": "రాష్ట్రం",
        "district": "జిల్లా",
        "village": "గ్రామం",
        "prediction_history": "అంచనా చరిత్ర - గత 7 రోజులు",
        "irrigation_prediction_history": "నీటిపారుదల అంచనా చరిత్ర - గత 7 రోజులు",
        "prediction_id": "అంచనా ID",
        "date_time": "తేదీ మరియు సమయం",
        "irrigation": "నీటిపారుదల",
        "irrigation_needed": "నీటిపారుదల అవసరం",
        "water_required_litres": "అవసరమైన నీరు (లీటర్లు)",
        "water_l": "నీరు (లీటర్లు)",
        "confidence": "నమ్మక స్థాయి (%)",
        "total_water": "మొత్తం సిఫార్సు చేసిన నీరు (లీటర్లు)",
        "irrigation_summary": "నీటిపారుదల సారాంశం",
        "required_records": "నీటిపారుదల అవసరమైన రికార్డులు",
        "total_water_recommended": "మొత్తం సిఫార్సు చేసిన నీరు",
        "generated_on": "రూపొందించిన సమయం",
        "not_available": "అందుబాటులో లేదు",
        "no_records": "రికార్డులు లేవు",
        "yes": "అవును",
        "no": "కాదు",
        "active": "క్రియాశీలం",
        "not_applicable": "వర్తించదు",
        "footer": "ఈ నివేదిక AI నీటిపారుదల నిర్వహణ వ్యవస్థ అంచనా మరియు పొలం రికార్డుల ఆధారంగా రూపొందించబడింది.",
    },

    "Tamil": {
        "system": "AI பாசன மேலாண்மை அமைப்பு",
        "report": "வயல் பாசன அறிக்கை",
        "field_information": "வயல் தகவல்",
        "field_id": "வயல் ID",
        "field_name": "வயல் பெயர்",
        "crop": "பயிர்",
        "area": "பரப்பளவு",
        "area_acres": "பரப்பளவு (ஏக்கர்)",
        "soil": "மண்",
        "soil_moisture": "மண் ஈரப்பதம்",
        "sowing_date": "விதைப்பு தேதி",
        "mulching_used": "மல்சிங் பயன்பாடு",
        "last_irrigation": "கடைசி பாசனம்",
        "last_irrigation_mm": "கடைசி பாசனம் (மி.மீ.)",
        "soil_ph": "மண் pH",
        "water_source": "நீர் ஆதாரம்",
        "irrigation_method": "பாசன முறை",
        "status": "நிலை",
        "state": "மாநிலம்",
        "district": "மாவட்டம்",
        "village": "கிராமம்",
        "prediction_history": "முன்னறிவிப்பு வரலாறு - கடந்த 7 நாட்கள்",
        "irrigation_prediction_history": "பாசன முன்னறிவிப்பு வரலாறு - கடந்த 7 நாட்கள்",
        "prediction_id": "முன்னறிவிப்பு ID",
        "date_time": "தேதி மற்றும் நேரம்",
        "irrigation": "பாசனம்",
        "irrigation_needed": "பாசனம் தேவை",
        "water_required_litres": "தேவையான நீர் (லிட்டர்)",
        "water_l": "நீர் (லிட்டர்)",
        "confidence": "நம்பகத்தன்மை (%)",
        "total_water": "மொத்த பரிந்துரைக்கப்பட்ட நீர் (லிட்டர்)",
        "irrigation_summary": "பாசன சுருக்கம்",
        "required_records": "பாசனம் தேவைப்படும் பதிவுகள்",
        "total_water_recommended": "மொத்த பரிந்துரைக்கப்பட்ட நீர்",
        "generated_on": "உருவாக்கப்பட்ட நேரம்",
        "not_available": "கிடைக்கவில்லை",
        "no_records": "பதிவுகள் இல்லை",
        "yes": "ஆம்",
        "no": "இல்லை",
        "active": "செயலில்",
        "not_applicable": "பொருந்தாது",
        "footer": "இந்த அறிக்கை AI பாசன மேலாண்மை அமைப்பின் முன்னறிவிப்பு மற்றும் வயல் பதிவுகளின் அடிப்படையில் உருவாக்கப்பட்டது.",
    },

    "Kannada": {
        "system": "AI ನೀರಾವರಿ ನಿರ್ವಹಣಾ ವ್ಯವಸ್ಥೆ",
        "report": "ಹೊಲ ನೀರಾವರಿ ವರದಿ",
        "field_information": "ಹೊಲದ ಮಾಹಿತಿ",
        "field_id": "ಹೊಲ ID",
        "field_name": "ಹೊಲದ ಹೆಸರು",
        "crop": "ಬೆಳೆ",
        "area": "ವಿಸ್ತೀರ್ಣ",
        "area_acres": "ವಿಸ್ತೀರ್ಣ (ಎಕರೆ)",
        "soil": "ಮಣ್ಣು",
        "soil_moisture": "ಮಣ್ಣಿನ ತೇವಾಂಶ",
        "sowing_date": "ಬಿತ್ತನೆ ದಿನಾಂಕ",
        "mulching_used": "ಮಲ್ಚಿಂಗ್ ಬಳಕೆ",
        "last_irrigation": "ಕೊನೆಯ ನೀರಾವರಿ",
        "last_irrigation_mm": "ಕೊನೆಯ ನೀರಾವರಿ (ಮಿಮೀ)",
        "soil_ph": "ಮಣ್ಣಿನ pH",
        "water_source": "ನೀರಿನ ಮೂಲ",
        "irrigation_method": "ನೀರಾವರಿ ವಿಧಾನ",
        "status": "ಸ್ಥಿತಿ",
        "state": "ರಾಜ್ಯ",
        "district": "ಜಿಲ್ಲೆ",
        "village": "ಗ್ರಾಮ",
        "prediction_history": "ಮುನ್ಸೂಚನೆ ಇತಿಹಾಸ - ಕಳೆದ 7 ದಿನಗಳು",
        "irrigation_prediction_history": "ನೀರಾವರಿ ಮುನ್ಸೂಚನೆ ಇತಿಹಾಸ - ಕಳೆದ 7 ದಿನಗಳು",
        "prediction_id": "ಮುನ್ಸೂಚನೆ ID",
        "date_time": "ದಿನಾಂಕ ಮತ್ತು ಸಮಯ",
        "irrigation": "ನೀರಾವರಿ",
        "irrigation_needed": "ನೀರಾವರಿ ಅಗತ್ಯ",
        "water_required_litres": "ಅಗತ್ಯವಿರುವ ನೀರು (ಲೀಟರ್)",
        "water_l": "ನೀರು (ಲೀಟರ್)",
        "confidence": "ವಿಶ್ವಾಸಾರ್ಹತೆ (%)",
        "total_water": "ಒಟ್ಟು ಶಿಫಾರಸು ಮಾಡಿದ ನೀರು (ಲೀಟರ್)",
        "irrigation_summary": "ನೀರಾವರಿ ಸಾರಾಂಶ",
        "required_records": "ನೀರಾವರಿ ಅಗತ್ಯವಿರುವ ದಾಖಲೆಗಳು",
        "total_water_recommended": "ಒಟ್ಟು ಶಿಫಾರಸು ಮಾಡಿದ ನೀರು",
        "generated_on": "ರಚಿಸಿದ ಸಮಯ",
        "not_available": "ಲಭ್ಯವಿಲ್ಲ",
        "no_records": "ದಾಖಲೆಗಳಿಲ್ಲ",
        "yes": "ಹೌದು",
        "no": "ಇಲ್ಲ",
        "active": "ಸಕ್ರಿಯ",
        "not_applicable": "ಅನ್ವಯಿಸುವುದಿಲ್ಲ",
        "footer": "ಈ ವರದಿಯನ್ನು AI ನೀರಾವರಿ ನಿರ್ವಹಣಾ ವ್ಯವಸ್ಥೆಯ ಮುನ್ಸೂಚನೆ ಮತ್ತು ಹೊಲದ ದಾಖಲೆಗಳ ಆಧಾರದ ಮೇಲೆ ರಚಿಸಲಾಗಿದೆ.",
    },

    "Malayalam": {
        "system": "AI ജലസേചന മാനേജ്മെന്റ് സിസ്റ്റം",
        "report": "കൃഷിയിട ജലസേചന റിപ്പോർട്ട്",
        "field_information": "കൃഷിയിട വിവരങ്ങൾ",
        "field_id": "കൃഷിയിട ID",
        "field_name": "കൃഷിയിടത്തിന്റെ പേര്",
        "crop": "വിള",
        "area": "വിസ്തീർണ്ണം",
        "area_acres": "വിസ്തീർണ്ണം (ഏക്കർ)",
        "soil": "മണ്ണ്",
        "soil_moisture": "മണ്ണിലെ ഈർപ്പം",
        "sowing_date": "വിതയ്ക്കുന്ന തീയതി",
        "mulching_used": "മൾച്ചിംഗ് ഉപയോഗം",
        "last_irrigation": "അവസാന ജലസേചനം",
        "last_irrigation_mm": "അവസാന ജലസേചനം (മില്ലീമീറ്റർ)",
        "soil_ph": "മണ്ണിന്റെ pH",
        "water_source": "ജലസ്രോതസ്സ്",
        "irrigation_method": "ജലസേചന രീതി",
        "status": "നില",
        "state": "സംസ്ഥാനം",
        "district": "ജില്ല",
        "village": "ഗ്രാമം",
        "prediction_history": "പ്രവചന ചരിത്രം - കഴിഞ്ഞ 7 ദിവസങ്ങൾ",
        "irrigation_prediction_history": "ജലസേചന പ്രവചന ചരിത്രം - കഴിഞ്ഞ 7 ദിവസങ്ങൾ",
        "prediction_id": "പ്രവചന ID",
        "date_time": "തീയതിയും സമയവും",
        "irrigation": "ജലസേചനം",
        "irrigation_needed": "ജലസേചനം ആവശ്യമാണ്",
        "water_required_litres": "ആവശ്യമായ വെള്ളം (ലിറ്റർ)",
        "water_l": "വെള്ളം (ലിറ്റർ)",
        "confidence": "വിശ്വാസ്യത (%)",
        "total_water": "ആകെ ശുപാർശ ചെയ്ത വെള്ളം (ലിറ്റർ)",
        "irrigation_summary": "ജലസേചന സംഗ്രഹം",
        "required_records": "ജലസേചനം ആവശ്യമായ രേഖകൾ",
        "total_water_recommended": "ആകെ ശുപാർശ ചെയ്ത വെള്ളം",
        "generated_on": "സൃഷ്ടിച്ച സമയം",
        "not_available": "ലഭ്യമല്ല",
        "no_records": "രേഖകളില്ല",
        "yes": "അതെ",
        "no": "ഇല്ല",
        "active": "സജീവം",
        "not_applicable": "ബാധകമല്ല",
        "footer": "AI ജലസേചന മാനേജ്മെന്റ് സിസ്റ്റത്തിന്റെ പ്രവചനങ്ങളും കൃഷിയിട രേഖകളും അടിസ്ഥാനമാക്കിയാണ് ഈ റിപ്പോർട്ട് തയ്യാറാക്കിയത്.",
    },

    "Marathi": {
        "system": "AI सिंचन व्यवस्थापन प्रणाली",
        "report": "शेत सिंचन अहवाल",
        "field_information": "शेताची माहिती",
        "field_id": "शेत ID",
        "field_name": "शेताचे नाव",
        "crop": "पीक",
        "area": "क्षेत्रफळ",
        "area_acres": "क्षेत्रफळ (एकर)",
        "soil": "माती",
        "soil_moisture": "मातीतील ओलावा",
        "sowing_date": "पेरणीची तारीख",
        "mulching_used": "मल्चिंग वापर",
        "last_irrigation": "शेवटचे सिंचन",
        "last_irrigation_mm": "शेवटचे सिंचन (मिमी)",
        "soil_ph": "मातीचा pH",
        "water_source": "पाण्याचा स्रोत",
        "irrigation_method": "सिंचन पद्धत",
        "status": "स्थिती",
        "state": "राज्य",
        "district": "जिल्हा",
        "village": "गाव",
        "prediction_history": "अंदाज इतिहास - मागील 7 दिवस",
        "irrigation_prediction_history": "सिंचन अंदाज इतिहास - मागील 7 दिवस",
        "prediction_id": "अंदाज ID",
        "date_time": "दिनांक आणि वेळ",
        "irrigation": "सिंचन",
        "irrigation_needed": "सिंचन आवश्यक",
        "water_required_litres": "आवश्यक पाणी (लिटर)",
        "water_l": "पाणी (लिटर)",
        "confidence": "विश्वासार्हता (%)",
        "total_water": "एकूण शिफारस केलेले पाणी (लिटर)",
        "irrigation_summary": "सिंचन सारांश",
        "required_records": "सिंचन आवश्यक नोंदी",
        "total_water_recommended": "एकूण शिफारस केलेले पाणी",
        "generated_on": "तयार करण्याची वेळ",
        "not_available": "उपलब्ध नाही",
        "no_records": "नोंदी नाहीत",
        "yes": "होय",
        "no": "नाही",
        "active": "सक्रिय",
        "not_applicable": "लागू नाही",
        "footer": "हा अहवाल AI सिंचन व्यवस्थापन प्रणालीच्या अंदाज आणि शेताच्या नोंदींवर आधारित तयार केला आहे.",
    },

    "Bengali": {
        "system": "AI সেচ ব্যবস্থাপনা ব্যবস্থা",
        "report": "খেত সেচ প্রতিবেদন",
        "field_information": "খেতের তথ্য",
        "field_id": "খেত ID",
        "field_name": "খেতের নাম",
        "crop": "ফসল",
        "area": "জমির পরিমাণ",
        "area_acres": "জমির পরিমাণ (একর)",
        "soil": "মাটি",
        "soil_moisture": "মাটির আর্দ্রতা",
        "sowing_date": "বপনের তারিখ",
        "mulching_used": "মালচিং ব্যবহার",
        "last_irrigation": "শেষ সেচ",
        "last_irrigation_mm": "শেষ সেচ (মিমি)",
        "soil_ph": "মাটির pH",
        "water_source": "জলের উৎস",
        "irrigation_method": "সেচ পদ্ধতি",
        "status": "অবস্থা",
        "state": "রাজ্য",
        "district": "জেলা",
        "village": "গ্রাম",
        "prediction_history": "পূর্বাভাসের ইতিহাস - গত ৭ দিন",
        "irrigation_prediction_history": "সেচ পূর্বাভাসের ইতিহাস - গত ৭ দিন",
        "prediction_id": "পূর্বাভাস ID",
        "date_time": "তারিখ ও সময়",
        "irrigation": "সেচ",
        "irrigation_needed": "সেচ প্রয়োজন",
        "water_required_litres": "প্রয়োজনীয় জল (লিটার)",
        "water_l": "জল (লিটার)",
        "confidence": "বিশ্বাসযোগ্যতা (%)",
        "total_water": "মোট প্রস্তাবিত জল (লিটার)",
        "irrigation_summary": "সেচের সারাংশ",
        "required_records": "সেচ প্রয়োজনীয় রেকর্ড",
        "total_water_recommended": "মোট প্রস্তাবিত জল",
        "generated_on": "তৈরির সময়",
        "not_available": "উপলব্ধ নয়",
        "no_records": "কোনও রেকর্ড নেই",
        "yes": "হ্যাঁ",
        "no": "না",
        "active": "সক্রিয়",
        "not_applicable": "প্রযোজ্য নয়",
        "footer": "এই প্রতিবেদনটি AI সেচ ব্যবস্থাপনা ব্যবস্থার পূর্বাভাস এবং খেতের রেকর্ডের ভিত্তিতে তৈরি করা হয়েছে।",
    },

    "Gujarati": {
        "system": "AI સિંચાઈ વ્યવસ્થાપન સિસ્ટમ",
        "report": "ખેત સિંચાઈ અહેવાલ",
        "field_information": "ખેતરની માહિતી",
        "field_id": "ખેતર ID",
        "field_name": "ખેતરનું નામ",
        "crop": "પાક",
        "area": "વિસ્તાર",
        "area_acres": "વિસ્તાર (એકર)",
        "soil": "માટી",
        "soil_moisture": "માટીની ભેજ",
        "sowing_date": "વાવણીની તારીખ",
        "mulching_used": "મલ્ચિંગનો ઉપયોગ",
        "last_irrigation": "છેલ્લી સિંચાઈ",
        "last_irrigation_mm": "છેલ્લી સિંચાઈ (મિમી)",
        "soil_ph": "માટીનું pH",
        "water_source": "પાણીનો સ્ત્રોત",
        "irrigation_method": "સિંચાઈ પદ્ધતિ",
        "status": "સ્થિતિ",
        "state": "રાજ્ય",
        "district": "જિલ્લો",
        "village": "ગામ",
        "prediction_history": "આગાહી ઇતિહાસ - છેલ્લા 7 દિવસ",
        "irrigation_prediction_history": "સિંચાઈ આગાહી ઇતિહાસ - છેલ્લા 7 દિવસ",
        "prediction_id": "આગાહી ID",
        "date_time": "તારીખ અને સમય",
        "irrigation": "સિંચાઈ",
        "irrigation_needed": "સિંચાઈ જરૂરી",
        "water_required_litres": "જરૂરી પાણી (લિટર)",
        "water_l": "પાણી (લિટર)",
        "confidence": "વિશ્વસનીયતા (%)",
        "total_water": "કુલ ભલામણ કરેલું પાણી (લિટર)",
        "irrigation_summary": "સિંચાઈ સારાંશ",
        "required_records": "સિંચાઈ જરૂરી રેકોર્ડ",
        "total_water_recommended": "કુલ ભલામણ કરેલું પાણી",
        "generated_on": "બનાવવાનો સમય",
        "not_available": "ઉપલબ્ધ નથી",
        "no_records": "કોઈ રેકોર્ડ નથી",
        "yes": "હા",
        "no": "ના",
        "active": "સક્રિય",
        "not_applicable": "લાગુ પડતું નથી",
        "footer": "આ અહેવાલ AI સિંચાઈ વ્યવસ્થાપન સિસ્ટમની આગાહી અને ખેતરના રેકોર્ડના આધારે બનાવવામાં આવ્યો છે.",
    },

    "Punjabi": {
        "system": "AI ਸਿੰਚਾਈ ਪ੍ਰਬੰਧਨ ਪ੍ਰਣਾਲੀ",
        "report": "ਖੇਤ ਸਿੰਚਾਈ ਰਿਪੋਰਟ",
        "field_information": "ਖੇਤ ਦੀ ਜਾਣਕਾਰੀ",
        "field_id": "ਖੇਤ ID",
        "field_name": "ਖੇਤ ਦਾ ਨਾਮ",
        "crop": "ਫਸਲ",
        "area": "ਖੇਤਰਫਲ",
        "area_acres": "ਖੇਤਰਫਲ (ਏਕੜ)",
        "soil": "ਮਿੱਟੀ",
        "soil_moisture": "ਮਿੱਟੀ ਦੀ ਨਮੀ",
        "sowing_date": "ਬਿਜਾਈ ਦੀ ਮਿਤੀ",
        "mulching_used": "ਮਲਚਿੰਗ ਦੀ ਵਰਤੋਂ",
        "last_irrigation": "ਆਖਰੀ ਸਿੰਚਾਈ",
        "last_irrigation_mm": "ਆਖਰੀ ਸਿੰਚਾਈ (ਮਿਮੀ)",
        "soil_ph": "ਮਿੱਟੀ ਦਾ pH",
        "water_source": "ਪਾਣੀ ਦਾ ਸਰੋਤ",
        "irrigation_method": "ਸਿੰਚਾਈ ਵਿਧੀ",
        "status": "ਸਥਿਤੀ",
        "state": "ਰਾਜ",
        "district": "ਜ਼ਿਲ੍ਹਾ",
        "village": "ਪਿੰਡ",
        "prediction_history": "ਭਵਿੱਖਬਾਣੀ ਇਤਿਹਾਸ - ਪਿਛਲੇ 7 ਦਿਨ",
        "irrigation_prediction_history": "ਸਿੰਚਾਈ ਭਵਿੱਖਬਾਣੀ ਇਤਿਹਾਸ - ਪਿਛਲੇ 7 ਦਿਨ",
        "prediction_id": "ਭਵਿੱਖਬਾਣੀ ID",
        "date_time": "ਮਿਤੀ ਅਤੇ ਸਮਾਂ",
        "irrigation": "ਸਿੰਚਾਈ",
        "irrigation_needed": "ਸਿੰਚਾਈ ਲੋੜੀਂਦੀ",
        "water_required_litres": "ਲੋੜੀਂਦਾ ਪਾਣੀ (ਲੀਟਰ)",
        "water_l": "ਪਾਣੀ (ਲੀਟਰ)",
        "confidence": "ਭਰੋਸੇਯੋਗਤਾ (%)",
        "total_water": "ਕੁੱਲ ਸਿਫਾਰਸ਼ ਕੀਤਾ ਪਾਣੀ (ਲੀਟਰ)",
        "irrigation_summary": "ਸਿੰਚਾਈ ਸਾਰਾਂਸ਼",
        "required_records": "ਸਿੰਚਾਈ ਲੋੜੀਂਦੇ ਰਿਕਾਰਡ",
        "total_water_recommended": "ਕੁੱਲ ਸਿਫਾਰਸ਼ ਕੀਤਾ ਪਾਣੀ",
        "generated_on": "ਤਿਆਰ ਕਰਨ ਦਾ ਸਮਾਂ",
        "not_available": "ਉਪਲਬਧ ਨਹੀਂ",
        "no_records": "ਕੋਈ ਰਿਕਾਰਡ ਨਹੀਂ",
        "yes": "ਹਾਂ",
        "no": "ਨਹੀਂ",
        "active": "ਸਰਗਰਮ",
        "not_applicable": "ਲਾਗੂ ਨਹੀਂ",
        "footer": "ਇਹ ਰਿਪੋਰਟ AI ਸਿੰਚਾਈ ਪ੍ਰਬੰਧਨ ਪ੍ਰਣਾਲੀ ਦੀ ਭਵਿੱਖਬਾਣੀ ਅਤੇ ਖੇਤ ਦੇ ਰਿਕਾਰਡਾਂ ਦੇ ਆਧਾਰ 'ਤੇ ਤਿਆਰ ਕੀਤੀ ਗਈ ਹੈ।",
    },

    "Odia": {
        "system": "AI ଜଳସେଚନ ପରିଚାଳନା ପ୍ରଣାଳୀ",
        "report": "କ୍ଷେତ ଜଳସେଚନ ରିପୋର୍ଟ",
        "field_information": "କ୍ଷେତ ସୂଚନା",
        "field_id": "କ୍ଷେତ ID",
        "field_name": "କ୍ଷେତ ନାମ",
        "crop": "ଫସଲ",
        "area": "କ୍ଷେତ୍ରଫଳ",
        "area_acres": "କ୍ଷେତ୍ରଫଳ (ଏକର)",
        "soil": "ମାଟି",
        "soil_moisture": "ମାଟିର ଆର୍ଦ୍ରତା",
        "sowing_date": "ବୁଣିବା ତାରିଖ",
        "mulching_used": "ମଲ୍ଚିଂ ବ୍ୟବହାର",
        "last_irrigation": "ଶେଷ ଜଳସେଚନ",
        "last_irrigation_mm": "ଶେଷ ଜଳସେଚନ (ମିମି)",
        "soil_ph": "ମାଟିର pH",
        "water_source": "ଜଳ ଉତ୍ସ",
        "irrigation_method": "ଜଳସେଚନ ପଦ୍ଧତି",
        "status": "ସ୍ଥିତି",
        "state": "ରାଜ୍ୟ",
        "district": "ଜିଲ୍ଲା",
        "village": "ଗାଁ",
        "prediction_history": "ପୂର୍ବାନୁମାନ ଇତିହାସ - ଗତ 7 ଦିନ",
        "irrigation_prediction_history": "ଜଳସେଚନ ପୂର୍ବାନୁମାନ ଇତିହାସ - ଗତ 7 ଦିନ",
        "prediction_id": "ପୂର୍ବାନୁମାନ ID",
        "date_time": "ତାରିଖ ଏବଂ ସମୟ",
        "irrigation": "ଜଳସେଚନ",
        "irrigation_needed": "ଜଳସେଚନ ଆବଶ୍ୟକ",
        "water_required_litres": "ଆବଶ୍ୟକ ଜଳ (ଲିଟର)",
        "water_l": "ଜଳ (ଲିଟର)",
        "confidence": "ବିଶ୍ୱସନୀୟତା (%)",
        "total_water": "ମୋଟ ସୁପାରିଶିତ ଜଳ (ଲିଟର)",
        "irrigation_summary": "ଜଳସେଚନ ସାରାଂଶ",
        "required_records": "ଜଳସେଚନ ଆବଶ୍ୟକ ରେକର୍ଡ",
        "total_water_recommended": "ମୋଟ ସୁପାରିଶିତ ଜଳ",
        "generated_on": "ତିଆରି ସମୟ",
        "not_available": "ଉପଲବ୍ଧ ନାହିଁ",
        "no_records": "କୌଣସି ରେକର୍ଡ ନାହିଁ",
        "yes": "ହଁ",
        "no": "ନା",
        "active": "ସକ୍ରିୟ",
        "not_applicable": "ପ୍ରଯୁଜ୍ୟ ନୁହେଁ",
        "footer": "ଏହି ରିପୋର୍ଟ AI ଜଳସେଚନ ପରିଚାଳନା ପ୍ରଣାଳୀର ପୂର୍ବାନୁମାନ ଏବଂ କ୍ଷେତ ରେକର୍ଡ ଉପରେ ଆଧାରିତ।",
    },
}


def get_report_language(language: str):
    language = unquote(language or "English").strip()

    aliases = {
        "en": "English",
        "english": "English",
        "hi": "Hindi",
        "hindi": "Hindi",
        "te": "Telugu",
        "telugu": "Telugu",
        "ta": "Tamil",
        "tamil": "Tamil",
        "kn": "Kannada",
        "kannada": "Kannada",
        "ml": "Malayalam",
        "malayalam": "Malayalam",
        "mr": "Marathi",
        "marathi": "Marathi",
        "bn": "Bengali",
        "bengali": "Bengali",
        "gu": "Gujarati",
        "gujarati": "Gujarati",
        "pa": "Punjabi",
        "punjabi": "Punjabi",
        "or": "Odia",
        "od": "Odia",
        "odia": "Odia",
    }

    key = aliases.get(language.lower(), "English")
    return REPORT_TRANSLATIONS.get(key, REPORT_TRANSLATIONS["English"]), key


# ============================================================
# REPORT ROUTER
# ============================================================

router = APIRouter(
    prefix="/reports",
    tags=["Reports"],
)


# ============================================================
# GET USER FIELD
# ============================================================

def get_user_field(
    field_id: int,
    db: Session,
    current_user: dict,
):
    field = (
        db.query(Field)
        .filter(
            Field.field_id == field_id,
            Field.user_id == current_user["user_id"],
        )
        .first()
    )

    if not field:
        raise HTTPException(
            status_code=404,
            detail="Field not found",
        )

    return field


# ============================================================
# GET PREDICTION HISTORY
# ============================================================

def get_prediction_history(
    field_id: int,
    user_id: int,
    db: Session,
):
    seven_days_ago = datetime.utcnow() - timedelta(days=7)

    records = (
        db.query(PredictionHistory)
        .filter(
            PredictionHistory.field_id == field_id,
            PredictionHistory.user_id == user_id,
            PredictionHistory.created_at >= seven_days_ago,
        )
        .order_by(
            PredictionHistory.created_at.desc()
        )
        .all()
    )

    return records


# ============================================================
# CSV REPORT
# ============================================================

@router.get("/csv/{field_id}")
def download_csv_report(
    field_id: int,
    language: str = "English",
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):

    # --------------------------------------------------------
    # Verify field ownership
    # --------------------------------------------------------

    field = get_user_field(
        field_id,
        db,
        current_user,
    )

    t, language_name = get_report_language(language)

    # --------------------------------------------------------
    # Get prediction history
    # --------------------------------------------------------

    history = get_prediction_history(
        field_id,
        current_user["user_id"],
        db,
    )

    # --------------------------------------------------------
    # Create CSV
    # --------------------------------------------------------

    output = StringIO()

    writer = csv.writer(output)

    writer.writerow([t["system"]])
    writer.writerow([t["report"]])
    writer.writerow([])

    writer.writerow([t["field_information"].upper()])

    writer.writerow([t["field_id"], field.field_id])
    writer.writerow([t["field_name"], field.field_name])
    writer.writerow([t["crop"], field.crop_name])
    writer.writerow([t["area_acres"], field.area])
    writer.writerow([t["soil"], field.soil_name])
    writer.writerow([
        t["soil_moisture"],
        field.soil_moisture_level or "Moist"
    ])
    writer.writerow([
        t["sowing_date"],
        (
            field.sowing_date.isoformat()
            if field.sowing_date
            else t["not_available"]
        ),
    ])
    writer.writerow([
        t["mulching_used"],
        field.mulching_used or t["no"]
    ])
    writer.writerow([
        t["last_irrigation_mm"],
        field.last_irrigation_mm or 0
    ])
    writer.writerow([
        t["soil_ph"],
        (
            field.soil_ph
            if field.soil_ph is not None
            else t["not_available"]
        ),
    ])
    writer.writerow([t["water_source"], field.water_source])
    writer.writerow([t["irrigation_method"], field.irrigation_method])
    writer.writerow([t["status"], field.status or t["active"]])
    writer.writerow([t["state"], field.state or t["not_available"]])
    writer.writerow([t["district"], field.district or t["not_available"]])
    writer.writerow([t["village"], field.village or t["not_available"]])

    writer.writerow([])
    writer.writerow([t["prediction_history"].upper()])

    writer.writerow([
        t["prediction_id"],
        t["date_time"],
        t["irrigation_needed"],
        t["water_required_litres"],
        t["confidence"],
    ])

    total_water = 0

    for record in history:
        water = (
            float(record.water_liters)
            if record.water_liters is not None
            else 0
        )

        total_water += water

        created_at = (
            record.created_at.isoformat()
            if record.created_at
            else ""
        )

        irrigation_value = (
            t["yes"]
            if record.irrigation_needed == "Yes"
            else t["no"]
            if record.irrigation_needed == "No"
            else record.irrigation_needed
        )

        writer.writerow([
            record.prediction_history_id,
            created_at,
            irrigation_value,
            water,
            (
                record.confidence
                if record.confidence is not None
                else ""
            ),
        ])

    if not history:
        writer.writerow([
            "-",
            t["no_records"],
            "-",
            0,
            "-",
        ])

    writer.writerow([])
    writer.writerow([
        t["total_water"],
        total_water
    ])

    # --------------------------------------------------------
    # Prepare CSV response
    # --------------------------------------------------------

    output.seek(0)

    csv_content = "\ufeff" + output.getvalue()

    filename = (
        f"irrigation_report_{field.field_id}_{language_name}.csv"
    )

    return StreamingResponse(
        iter([csv_content]),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition":
                f'attachment; filename="{filename}"'
        },
    )


# ============================================================
# PDF REPORT
# ============================================================

@router.get("/pdf/{field_id}")
def download_pdf_report(
    field_id: int,
    language: str = "English",
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):

    # --------------------------------------------------------
    # Verify field ownership
    # --------------------------------------------------------

    field = get_user_field(
        field_id,
        db,
        current_user,
    )

    t, language_name = get_report_language(language)

    # --------------------------------------------------------
    # Get prediction history
    # --------------------------------------------------------

    history = get_prediction_history(
        field_id,
        current_user["user_id"],
        db,
    )

    # --------------------------------------------------------
    # Create PDF in memory
    # --------------------------------------------------------

    buffer = BytesIO()

    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=15 * mm,
        leftMargin=15 * mm,
        topMargin=15 * mm,
        bottomMargin=15 * mm,
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "ReportTitle",
        parent=styles["Title"],
        alignment=TA_CENTER,
        fontName=NIRMALA_FONT,
        fontSize=20,
        spaceAfter=8,
    )

    subtitle_style = ParagraphStyle(
        "ReportSubtitle",
        parent=styles["Normal"],
        alignment=TA_CENTER,
        fontName=NIRMALA_FONT,
        fontSize=10,
        spaceAfter=15,
    )

    heading_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Heading2"],
        fontName=NIRMALA_FONT,
        fontSize=13,
        spaceBefore=10,
        spaceAfter=8,
    )

    normal_style = ParagraphStyle(
        "NormalReport",
        parent=styles["Normal"],
        fontName=NIRMALA_FONT,
        fontSize=9,
        leading=12,
    )

    story = []

    # ========================================================
    # TITLE
    # ========================================================

    story.append(
        Paragraph(
            t["system"],
            title_style,
        )
    )

    story.append(
        Paragraph(
            t["report"],
            subtitle_style,
        )
    )

    story.append(
        Paragraph(
            (
                t["generated_on"] + ": "
                f"{datetime.now().strftime('%d %b %Y, %I:%M %p')}"
            ),
            normal_style,
        )
    )

    story.append(
        Spacer(1, 8)
    )

    # ========================================================
    # FIELD INFORMATION
    # ========================================================

    story.append(
        Paragraph(
            t["field_information"],
            heading_style,
        )
    )

    field_data = [
        [
            t["field_id"],
            str(field.field_id),
        ],
        [
            t["field_name"],
            field.field_name,
        ],
        [
            t["crop"],
            field.crop_name,
        ],
        [
            t["area"],
            f"{field.area} Acres",
        ],
        [
            t["soil"],
            field.soil_name,
        ],
        [
            t["soil_moisture"],
            field.soil_moisture_level or "Moist",
        ],
        [
            t["sowing_date"],
            (
                field.sowing_date.strftime("%d %b %Y")
                if field.sowing_date
                else t["not_available"]
            ),
        ],
        [
            t["mulching_used"],
            field.mulching_used or t["no"],
        ],
        [
            t["last_irrigation"],
            f"{field.last_irrigation_mm or 0} mm",
        ],
        [
            t["soil_ph"],
            (
                str(field.soil_ph)
                if field.soil_ph is not None
                else t["not_available"]
            ),
        ],
        [
            t["water_source"],
            field.water_source,
        ],
        [
            t["irrigation_method"],
            field.irrigation_method,
        ],
        [
            t["status"],
            field.status or t["active"],
        ],
        [
            t["state"],
            field.state or t["not_available"],
        ],
        [
            t["district"],
            field.district or t["not_available"],
        ],
        [
            t["village"],
            field.village or t["not_available"],
        ],
    ]

    field_table = Table(
        field_data,
        colWidths=[
            55 * mm,
            115 * mm,
        ],
    )

    field_table.setStyle(
        TableStyle(
            [
                (
                    "BACKGROUND",
                    (0, 0),
                    (0, -1),
                    colors.HexColor("#E8F5E9"),
                ),
                (
                    "TEXTCOLOR",
                    (0, 0),
                    (0, -1),
                    colors.HexColor("#166534"),
                ),
                (
                    "FONTNAME",
                    (0, 0),
                    (0, -1),
                    NIRMALA_FONT,
                ),
                (
                    "FONTNAME",
                    (1, 0),
                    (1, -1),
                    NIRMALA_FONT,
                ),
                (
                    "FONTSIZE",
                    (0, 0),
                    (-1, -1),
                    9,
                ),
                (
                    "GRID",
                    (0, 0),
                    (-1, -1),
                    0.5,
                    colors.lightgrey,
                ),
                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "MIDDLE",
                ),
                (
                    "TOPPADDING",
                    (0, 0),
                    (-1, -1),
                    6,
                ),
                (
                    "BOTTOMPADDING",
                    (0, 0),
                    (-1, -1),
                    6,
                ),
            ]
        )
    )

    story.append(field_table)

    story.append(
        Spacer(1, 12)
    )

    # ========================================================
    # PREDICTION HISTORY
    # ========================================================

    story.append(
        Paragraph(
            t["irrigation_prediction_history"],
            heading_style,
        )
    )

    history_data = [
        [
            "ID",
            t["date_time"],
            t["irrigation"],
            t["water_l"],
            t["confidence"],
        ]
    ]

    total_water = 0

    for record in history:

        water = (
            float(record.water_liters)
            if record.water_liters is not None
            else 0
        )

        total_water += water

        created_at = (
            record.created_at.strftime(
                "%d %b %Y %I:%M %p"
            )
            if record.created_at
            else t["not_applicable"]
        )

        history_data.append(
            [
                str(record.prediction_history_id),
                created_at,
                record.irrigation_needed,
                f"{water:,.0f}",
                (
                    f"{record.confidence:.1f}%"
                    if record.confidence is not None
                    else t["not_applicable"]
                ),
            ]
        )

    if not history:
        history_data.append(
            [
                "-",
                t["no_records"],
                "-",
                "0",
                "-",
            ]
        )

    history_table = Table(
        history_data,
        colWidths=[
            18 * mm,
            48 * mm,
            30 * mm,
            32 * mm,
            30 * mm,
        ],
        repeatRows=1,
    )

    history_table.setStyle(
        TableStyle(
            [
                (
                    "BACKGROUND",
                    (0, 0),
                    (-1, 0),
                    colors.HexColor("#059669"),
                ),
                (
                    "TEXTCOLOR",
                    (0, 0),
                    (-1, 0),
                    colors.white,
                ),
                (
                    "FONTNAME",
                    (0, 0),
                    (-1, 0),
                    NIRMALA_FONT,
                ),
                (
                    "FONTNAME",
                    (0, 1),
                    (-1, -1),
                    NIRMALA_FONT,
                ),
                (
                    "FONTSIZE",
                    (0, 0),
                    (-1, -1),
                    8,
                ),
                (
                    "GRID",
                    (0, 0),
                    (-1, -1),
                    0.5,
                    colors.lightgrey,
                ),
                (
                    "ALIGN",
                    (0, 0),
                    (-1, -1),
                    "CENTER",
                ),
                (
                    "VALIGN",
                    (0, 0),
                    (-1, -1),
                    "MIDDLE",
                ),
                (
                    "TOPPADDING",
                    (0, 0),
                    (-1, -1),
                    6,
                ),
                (
                    "BOTTOMPADDING",
                    (0, 0),
                    (-1, -1),
                    6,
                ),
            ]
        )
    )

    story.append(history_table)

    story.append(
        Spacer(1, 12)
    )

    # ========================================================
    # SUMMARY
    # ========================================================

    story.append(
        Paragraph(
            t["irrigation_summary"],
            heading_style,
        )
    )

    irrigation_count = sum(
        1
        for record in history
        if record.irrigation_needed == "Yes"
    )

    summary_data = [
        [
            t["required_records"],
            str(irrigation_count),
        ],
        [
            t["total_water_recommended"],
            f"{total_water:,.0f} Litres",
        ],
    ]

    summary_table = Table(
        summary_data,
        colWidths=[
            85 * mm,
            85 * mm,
        ],
    )

    summary_table.setStyle(
        TableStyle(
            [
                (
                    "BACKGROUND",
                    (0, 0),
                    (0, -1),
                    colors.HexColor("#E8F5E9"),
                ),
                (
                    "FONTNAME",
                    (0, 0),
                    (0, -1),
                    NIRMALA_FONT,
                ),
                (
                    "FONTNAME",
                    (1, 0),
                    (1, -1),
                    NIRMALA_FONT,
                ),
                (
                    "FONTSIZE",
                    (0, 0),
                    (-1, -1),
                    10,
                ),
                (
                    "GRID",
                    (0, 0),
                    (-1, -1),
                    0.5,
                    colors.lightgrey,
                ),
                (
                    "TOPPADDING",
                    (0, 0),
                    (-1, -1),
                    8,
                ),
                (
                    "BOTTOMPADDING",
                    (0, 0),
                    (-1, -1),
                    8,
                ),
            ]
        )
    )

    story.append(summary_table)

    story.append(
        Spacer(1, 15)
    )

    story.append(
        Paragraph(
            (
                t["footer"]
            ),
            normal_style,
        )
    )

    # ========================================================
    # BUILD PDF
    # ========================================================

    document.build(story)

    buffer.seek(0)

    filename = (
        f"irrigation_report_{field.field_id}.pdf"
    )

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
                f'attachment; filename="{filename}"'
        },
    )