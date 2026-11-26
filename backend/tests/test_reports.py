def test_csv_report_returns_download(auth_client, seeded_data):
    response = auth_client.get("/reports/csv/1")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/csv")
    assert "attachment" in response.headers["content-disposition"]
    assert "Field Irrigation Report" in response.text


def test_pdf_report_returns_download(auth_client, seeded_data):
    response = auth_client.get("/reports/pdf/1")
    assert response.status_code == 200
    assert response.headers["content-type"].startswith("application/pdf")
    assert response.content.startswith(b"%PDF")
