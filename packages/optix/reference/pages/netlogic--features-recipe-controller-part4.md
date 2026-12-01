# RecipeController (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/RecipeController.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `RecipeController : BaseNetLogic`
- Export methods: `ApplyFromDB`, `ApplyFromEditModel`, `Delete`, `Export`, `Import`, `LoadFromPLC`, `SaveToDB`, `SelectFromDB`
- Lifecycle overrides: `Start`, `Stop`
- Part 4 of 4: the class continues in the next page.

```csharp
        public CSVFileReader(string filePath) => streamReader = new StreamReader(filePath, System.Text.Encoding.UTF8);

        public bool EndOfFile() => streamReader.EndOfStream;

        public List<string> ReadLine()
        {
            if (EndOfFile())
                return null;

            string line = streamReader.ReadLine();

            var result = WrapFields ? ParseLineWrappingFields(line) : ParseLineWithoutWrappingFields(line);

            currentLineNumber++;
            return result;

        }

        private List<string> ParseLineWithoutWrappingFields(string line)
        {
            if (string.IsNullOrEmpty(line) && !IgnoreMalformedLines)
                throw new FormatException($"Error processing line {currentLineNumber}. Line cannot be empty");

            return line.Split(FieldDelimiter).ToList();
        }

        private List<string> ParseLineWrappingFields(string line)
        {
            var fields = new List<string>();
            var buffer = new StringBuilder("");
            bool fieldParsing = false;

            int i = 0;
            while (i < line.Length)
            {
                if (!fieldParsing)
                {
                    if (IsWhiteSpace(line, i))
                    {
                        ++i;
                        continue;
                    }

                    // Line and column numbers must be 1-based for messages to user
                    string lineErrorMessage = $"Error processing line {currentLineNumber}";
                    if (i == 0)
                    {
                        // A line must begin with the quotation mark
                        if (!IsQuoteChar(line, i))
                        {
                            if (IgnoreMalformedLines)
                                return null;
                            else
                                throw new FormatException($"{lineErrorMessage}. Expected quotation marks at column {i + 1}");
                        }

                        fieldParsing = true;
                    }
                    else
                    {
                        if (IsQuoteChar(line, i))
                        {
                            fieldParsing = true;
                        }
                        else if (!IsFieldDelimiter(line, i))
                        {
                            if (IgnoreMalformedLines)
                                return null;
                            else
                                throw new FormatException($"{lineErrorMessage}. Wrong field delimiter at column {i + 1}");
                        }
                    }

                    ++i;
                }
                else
                {
                    if (IsEscapedQuoteChar(line, i))
                    {
                        i += 2;
                        _ = buffer.Append(QuoteChar);
                    }
                    else if (IsQuoteChar(line, i))
                    {
                        fields.Add(buffer.ToString());
                        _ = buffer.Clear();
                        fieldParsing = false;
                        ++i;
                    }
                    else
                    {
                        _ = buffer.Append(line[i]);
                        ++i;
                    }
                }
            }

            return fields;
        }

        private bool IsEscapedQuoteChar(string line, int i) => line[i] == QuoteChar && i != line.Length - 1 && line[i + 1] == QuoteChar;

        private bool IsQuoteChar(string line, int i) => line[i] == QuoteChar;

        private bool IsFieldDelimiter(string line, int i) => line[i] == FieldDelimiter;

        private bool IsWhiteSpace(string line, int i) => char.IsWhiteSpace(line[i]);

        private readonly StreamReader streamReader;
        private int currentLineNumber = 1;

        #region IDisposable support
        private bool disposed = false;
        protected virtual void Dispose(bool disposing)
        {
            if (disposed)
                return;

            if (disposing)
                streamReader.Dispose();

            disposed = true;
        }

        public void Dispose() => Dispose(true);
        #endregion
    }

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

    private RemoteVariableSynchronizer variableSynchronizer;
    private DelayedTask task;
    private readonly object lockObject = new object();
    private IUAVariable ApplyFromDBTrigger;
    private IUAVariable ApplyFromEditModelTrigger;
    private IUAVariable DeleteTrigger;
    private IUAVariable ExportTrigger;
    private IUAVariable ImportTrigger;
    private IUAVariable LoadFromPLCTrigger;
    private IUAVariable SaveToDBTrigger;
    private IUAVariable SelectFromDBTrigger;
}
```

