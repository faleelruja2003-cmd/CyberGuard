import test from 'node:test';
import assert from 'node:assert/strict';
import { detectLanguage } from './languageDetector.ts';
import { anonymizeMessage, preprocessMessage } from './preprocessor.ts';
import { evaluateRules } from './ruleEngine.ts';
import { analyzeUrlStatic } from './urlAnalyzer.ts';
import { ILLUSTRATIVE_MULTILINGUAL_DATASET } from './dataset.ts';
import { runHeldOutEvaluation } from './mlClassifier.ts';
import { analyzeMessage } from './analyzer.ts';

test('detectLanguage identifies English, Sinhala, Tamil, Singlish, Tanglish, and code-mixed messages', () => {
  assert.equal(detectLanguage('Your meeting is scheduled for tomorrow morning at 10 AM.').detectedLanguage, 'en');
  assert.equal(detectLanguage('ඔබේ බැංකු ගිණුම අත්හිටුවනු ලැබේ වහාම').detectedLanguage, 'si');
  assert.equal(detectLanguage('உங்கள் வங்கி கணக்கு உடனடியாக முடக்கப்படும்').detectedLanguage, 'ta');
  assert.equal(detectLanguage('Oyage banku ginuma block wei ikmanata OTP eka ewanna').detectedLanguage, 'singlish');
  assert.equal(detectLanguage('Unga vanki kanakku udane mudakkapadum OTP sollunga').detectedLanguage, 'tanglish');
  assert.equal(detectLanguage('URGENT Alert: ඔබේ account suspended wei verify now immediately').detectedLanguage, 'mixed');
});

test('anonymizeMessage redacts phone numbers, emails, OTPs, and card/account numbers', () => {
  const sample = 'Call 077 123 4567 or test@example.com with OTP: 482910 and card 4532 1234 5678 9012';
  const redacted = anonymizeMessage(sample);
  assert.ok(!redacted.includes('482910'));
  assert.ok(!redacted.includes('test@example.com'));
  assert.ok(!redacted.includes('4532 1234'));
  assert.ok(redacted.includes('[EMAIL]'));
  assert.ok(redacted.includes('[REDACTED]'));
});

test('evaluateRules avoids flagging a single weak keyword as high risk and dampens awareness messages', () => {
  const singleKeyword = evaluateRules('Please call the bank tomorrow.');
  assert.ok(singleKeyword.adjustedRuleScore <= 30);

  const benignWarning = evaluateRules('Security reminder: We will never ask for your OTP or password via SMS.');
  assert.ok(benignWarning.benignSignals.length > 0);
  assert.ok(benignWarning.adjustedRuleScore < 25);
});

test('analyzeUrlStatic catches IP hosts, shorteners, suspicious TLDs, and Sri Lankan brand impersonation', () => {
  const phishing = analyzeUrlStatic('http://boc-online-verify.xyz/login?otp=123');
  assert.equal(phishing.riskCategory, 'High');
  assert.equal(phishing.impersonatedBrand, 'Bank of Ceylon (BOC)');
  assert.equal(phishing.usesHttps, false);
  assert.equal(phishing.hasSuspiciousTld, true);

  const ipUrl = analyzeUrlStatic('http://192.168.10.2/verify');
  assert.equal(ipUrl.hasIpHost, true);
  assert.ok(ipUrl.riskScore >= 50);

  const official = analyzeUrlStatic('https://www.boc.lk/personal-banking');
  assert.equal(official.riskCategory, 'Low');
  assert.equal(official.impersonatedBrand, null);
});

test('preprocessMessage extracts URLs and normalizes obfuscated tokens', () => {
  const prep = preprocessMessage('Send 0tp now at http://boc-fake.xyz/verify');
  assert.ok(prep.extractedUrls.includes('http://boc-fake.xyz/verify'));
  assert.ok(prep.normalized.includes('otp'));
});

test('analyzeMessage flags Singlish OTP scam as High Risk with separate risk score and confidence', () => {
  const result = analyzeMessage(
    'Oyage banku ginuma adama block wei! Ikmanata 6-digit OTP eka ewanna me link eka click karanna http://boc-alert.xyz/login',
  );
  assert.equal(result.riskCategory, 'High');
  assert.ok(result.riskScore >= 65);
  assert.ok(result.modelConfidence >= 42 && result.modelConfidence <= 95);
  assert.ok(result.triggeredRules.some((r) => r.ruleId === 'R05'));
  assert.ok(result.triggeredRules.some((r) => r.ruleId === 'R06'));
  assert.ok(result.explanation.length > 20);
});

test('runHeldOutEvaluation computes real metrics without data leakage', () => {
  const metrics = runHeldOutEvaluation(ILLUSTRATIVE_MULTILINGUAL_DATASET);
  const overallHybrid = metrics.find((m) => m.languageSlice === 'all' && m.approach === 'hybrid');
  assert.ok(overallHybrid);
  assert.equal(overallHybrid.isMeasured, true);
  assert.ok(overallHybrid.accuracy >= 70);
  assert.ok(overallHybrid.sampleCount > 20);
});
