# ImportAndExportTranslations (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/ImportAndExportTranslations.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `ImportAndExportTranslations : BaseNetLogic`
- Export methods: `ExportTranslations`, `ImportTranslations`
- Part 3 of 3: the class continues in the next page.

```csharp
    #region CSVFileWriter
    private class CSVFileWriter : IDisposable
    {
        public char FieldDelimiter { get; set; } = ',';

        public char QuoteChar { get; set; } = '"';

        public bool WrapFields { get; set; } = false;

        public CSVFileWriter(string filePath) => streamWriter = new StreamWriter(filePath, false, System.Text.Encoding.UTF8);

        public void WriteLine(string[] fields)
        {
            var stringBuilder = new StringBuilder();

            for (int i = 0; i < fields.Length; ++i)
            {
                if (WrapFields)
                    _ = stringBuilder.AppendFormat("{0}{1}{0}", QuoteChar, EscapeField(fields[i]));
                else
                    _ = stringBuilder.AppendFormat("{0}", fields[i]);

                if (i != fields.Length - 1)
                    _ = stringBuilder.Append(FieldDelimiter);
            }

            streamWriter.WriteLine(stringBuilder.ToString());
            streamWriter.Flush();
        }

        private string EscapeField(string field)
        {
            string quoteCharString = QuoteChar.ToString();
            return field.Replace(quoteCharString, quoteCharString + quoteCharString);
        }

        private readonly StreamWriter streamWriter;

        #region IDisposable Support
        private bool disposed = false;
        protected virtual void Dispose(bool disposing)
        {
            if (disposed)
                return;

            if (disposing)
                streamWriter.Dispose();

            disposed = true;
        }

        public void Dispose() => Dispose(true);

        #endregion
    }
    #endregion

    private string ReplaceNewLineWithSymbol(string i) => i.Replace("\n", newLinePlaceHolder);
    private string ReplaceSymbolWithNewLine(string i) => i.Replace(newLinePlaceHolder, "\n");

    private const string newLinePlaceHolder = "\\n";
}
```

