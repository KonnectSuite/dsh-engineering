# ImportAndExportTranslations (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/ImportAndExportTranslations.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `ImportAndExportTranslations : BaseNetLogic`
- Export methods: `ExportTranslations`, `ImportTranslations`
- Part 2 of 3: the class continues in the next page.

```csharp
            localizationDictionary.Value = new UAValue(newTranslations);
            Log.Info("ImportAndExportTranslations", $"Successfully updated {keyUpdated - 1} of {actualTranslationsRows - 1} keys into {localizationDictionary.BrowseName} dictionary");

        }
        catch (Exception ex)
        {
            Log.Error("ImportAndExportTranslations", $"Unable to import the translations: {ex}");
        }
    }

    private string GetCSVFilePath()
    {
        var csvPathVariable = LogicObject.GetVariable("CSVPath");
        if (csvPathVariable == null)
        {
            Log.Error("ImportAndExportTranslations", "CSVPath variable not found");
            return "";
        }

        string csvPath = LogicObject.GetVariable("CSVPath").Value;
        string[] csvSplittedPath = csvPath.Split('/');
        if (csvSplittedPath.Length <= 1)
        {
            return ResourceUri.FromProjectRelativePath(LogicObject.GetVariable("CSVPath").Value).Uri;
        }
        else
        {

            return new ResourceUri(csvPathVariable.Value).Uri;
        }
    }

    private char? GetCharacterSeparator()
    {
        var separatorVariable = LogicObject.GetVariable("CharacterSeparator");
        if (separatorVariable == null)
        {
            Log.Error("ImportAndExportTranslations", "CharacterSeparator variable not found");
            return null;
        }

        string separator = separatorVariable.Value;

        if (separator.Length != 1 || separator == string.Empty)
        {
            Log.Error("ImportAndExportTranslations", "Wrong CharacterSeparator configuration. Please insert a char");
            return null;
        }

        if (char.TryParse(separator, out char result))
            return result;

        return null;
    }

    private bool GetWrapFields()
    {
        var wrapFieldsVariable = LogicObject.GetVariable("WrapFields");
        if (wrapFieldsVariable == null)
        {
            Log.Error("ImportAndExportTranslations", "WrapFields variable not found");
            return false;
        }

        return wrapFieldsVariable.Value;
    }

    private IUAVariable GetDictionary()
    {
        var dictionaryVariable = LogicObject.GetVariable("LocalizationDictionary");
        if (dictionaryVariable == null)
        {
            Log.Info("ImportAndExportTranslations", "The first localization dictionary found will be used since the LocalizationDictionary variable cannot be not found");
            return GetDefaultDictionary();
        }

        NodeId nodeIdDictionaryValue = dictionaryVariable.Value;
        if (nodeIdDictionaryValue == null)
        {
            Log.Info("ImportAndExportTranslations", "The first localization dictionary found will be used since the LocalizationDictionary variable is not set");
            return GetDefaultDictionary();
        }

        var dictionaryNode = InformationModel.Get(nodeIdDictionaryValue);
        if (dictionaryNode == null)
        {
            Log.Error("ImportAndExportTranslations", "The node pointed by the LocalizationDictionary variable cannot be found");
            return null;
        }

        var resultDictionaryVariable = dictionaryNode as IUAVariable;
        if (resultDictionaryVariable == null || !resultDictionaryVariable.IsInstanceOf(FTOptix.Core.VariableTypes.LocalizationDictionary))
            Log.Error("ImportAndExportTranslations", "The node pointed by the LocalizationDictionary variable is not a localization dictionary");

        return resultDictionaryVariable;
    }

    private IUAVariable GetDefaultDictionary()
    {
        var localizationDictionaryType = Project.Current.Context.GetNode(FTOptix.Core.VariableTypes.LocalizationDictionary);
        var localizationDictionaries = localizationDictionaryType.InverseRefs.GetNodes(OpcUa.ReferenceTypes.HasTypeDefinition);

        foreach (var dictionaryNode in localizationDictionaries)
        {
            if (dictionaryNode.NodeId.NamespaceIndex == Project.Current.NodeId.NamespaceIndex)
                return (IUAVariable)dictionaryNode;
        }

        return null;
    }

    #region CSVFileReader
    private class CSVFileReader : IDisposable
    {
        public char FieldDelimiter { get; set; } = ',';

        public char QuoteChar { get; set; } = '"';

        public bool WrapFields { get; set; } = false;

        public bool IgnoreMalformedLines { get; set; } = false;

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

        public List<List<string>> ReadAll()
        {
            var result = new List<List<string>>();
            while (!EndOfFile())
                result.Add(ReadLine());

            return result;
        }

        private List<string> ParseLineWithoutWrappingFields(string line)
        {
            if (string.IsNullOrEmpty(line) && !IgnoreMalformedLines)
                throw new FormatException($"Error processing line {currentLineNumber}. Line cannot be empty");

            if (line.Length > 1 && IsQuoteChar(line, 0) && IsQuoteChar(line, line.Length - 1))
                line = line[1..^1];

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

                    string lineErrorMessage = $"Error processing line {currentLineNumber}";
                    if (i == 0)
                    {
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
    #endregion

```

