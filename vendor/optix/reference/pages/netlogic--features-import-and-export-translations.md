# ImportAndExportTranslations (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/ImportAndExportTranslations.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `ImportAndExportTranslations : BaseNetLogic`
- Export methods: `ExportTranslations`, `ImportTranslations`
- Part 1 of 3: the class continues in the next page.

```csharp
#region Using directives
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using FTOptix.Core;
using FTOptix.HMIProject;
using FTOptix.NetLogic;
using UAManagedCore;
using FTOptix.MQTTClient;
using FTOptix.MQTTBroker;
using OpcUa = UAManagedCore.OpcUa;
#endregion

public class ImportAndExportTranslations : BaseNetLogic
{
    [ExportMethod]
    public void ExportTranslations()
    {
        Log.Info("ImportAndExportTranslations", $"--- Begin Export ---");
        string csvPath = GetCSVFilePath();
        if (string.IsNullOrEmpty(csvPath))
        {
            Log.Error("ImportAndExportTranslations", "No CSV file, please fill the CSVPath variable");
            return;
        }

        char? characterSeparator = GetCharacterSeparator();
        if (characterSeparator == null || characterSeparator == '\0')
            return;

        bool wrapFields = GetWrapFields();

        var localizationDictionary = GetDictionary();
        if (localizationDictionary == null)
        {
            Log.Error("ImportAndExportTranslations", "No translation table found");
            return;
        }

        string[,] dictionary = (string[,])localizationDictionary.Value.Value;
        int rowCount = dictionary.GetLength(0);
        int columnCount = dictionary.GetLength(1);

        try
        {
            using (var csvWriter = new CSVFileWriter(csvPath) { FieldDelimiter = characterSeparator.Value, WrapFields = wrapFields })
            {
                for (int currentRow = 0; currentRow < rowCount; ++currentRow)
                {
                    string[] row = new string[columnCount];

                    for (int currentColumn = 0; currentColumn < columnCount; ++currentColumn)
                    {
                        if (currentRow == 0 && currentColumn == 0)
                            row[currentColumn] = "Key";
                        else
                            row[currentColumn] = ReplaceNewLineWithSymbol(dictionary[currentRow, currentColumn]);
                    }

                    csvWriter.WriteLine(row);
                }
            }

            Log.Info("ImportAndExportTranslations", $"Translations successfully exported to {csvPath}");
        }
        catch (Exception ex)
        {
            Log.Error("ImportAndExportTranslations", $"Unable to export the translations: {ex}");
        }
    }

    [ExportMethod]
    public void ImportTranslations()
    {
        Log.Info("ImportAndExportTranslations", $"--- Begin Import ---");
        string csvPath = GetCSVFilePath();

        if (string.IsNullOrEmpty(csvPath))
        {
            Log.Error("ImportAndExportTranslations", "No CSV file chosen, please fill the CSVPath variable");
            return;
        }

        char? characterSeparator = GetCharacterSeparator();
        if (characterSeparator == null || characterSeparator == '\0')
            return;

        bool wrapFields = GetWrapFields();

        var localizationDictionary = GetDictionary();
        if (localizationDictionary == null)
        {
            Log.Error("ImportAndExportTranslations", "No translation table found");
            return;
        }

        if (!File.Exists(csvPath))
        {
            Log.Error("ImportAndExportTranslations", $"The file {csvPath} does not exist");
            return;
        }

        try
        {
            using var csvReader = new CSVFileReader(csvPath) { FieldDelimiter = characterSeparator.Value, WrapFields = wrapFields };

            if (csvReader.EndOfFile())
            {
                Log.Error("ImportAndExportTranslations", $"The file {csvPath} is empty");
                return;
            }

            var fileTranslations = csvReader.ReadAll();
            if (fileTranslations.Count == 0 || fileTranslations[0].Count == 0)
                return;

            int fileTranslationsRows = fileTranslations.Count;
            int fileTranslationsColumns = fileTranslations[0].Count;

            string[,] actualTranslations = (string[,])localizationDictionary.Value.Value;
            int actualTranslationsRows = actualTranslations.GetLength(0);
            int actualTranslationsColumns = actualTranslations.GetLength(1);

            string[,] newTranslations;

            if (actualTranslationsColumns > fileTranslationsColumns)
            {
                Log.Error("ImportAndExportTranslations", $"One or more columns are missing into CSV file");
                return;
            }

            if (actualTranslationsColumns < fileTranslationsColumns)
            {
                newTranslations = new string[actualTranslationsRows, fileTranslationsColumns];
            }
            else
            {
                newTranslations = new string[actualTranslationsRows, actualTranslationsColumns];
            }

            var actualTranslationList = actualTranslations.Cast<string>()
                .Select((x, i) => new { x, index = i / actualTranslations.GetLength(1) })
                .GroupBy(x => x.index)
                .Select(x => x.Select(s => s.x).ToList())
                .Skip(1)
                .ToList();
            var fileTranslationKeys = fileTranslations.Select(fileTranslation => fileTranslation.FirstOrDefault()).Skip(1).ToList();
            var removedTranslations = fileTranslationKeys.Except(actualTranslationList.Select(actualTranslation => actualTranslation.FirstOrDefault())).ToList();
            if (removedTranslations.Count > 0)
            {
                string[,] newTranslationsResized = new string[actualTranslationsRows + removedTranslations.Count, Math.Max(actualTranslationsColumns, fileTranslationsColumns)];
                Array.Copy(newTranslations, newTranslationsResized, newTranslations.Length);
                newTranslations = newTranslationsResized;

                int newKeysIndex = 0;
                foreach (string removedTranslation in removedTranslations)
                {
                    for (int keyFoundColumn = 0; keyFoundColumn < Math.Max(actualTranslationsColumns, fileTranslationsColumns); ++keyFoundColumn)
                    {
                        newTranslations[actualTranslationsRows + newKeysIndex, keyFoundColumn] = ReplaceSymbolWithNewLine(fileTranslations[fileTranslationKeys.IndexOf(removedTranslation) + 1][keyFoundColumn]);
                    }
                    newKeysIndex++;
                }
            }

            fileTranslations[0][0] = "";

            int keyFoundRow;
            int keyUpdated = 0;
            for (int currentActualTranslationRow = 0; currentActualTranslationRow < actualTranslationsRows; ++currentActualTranslationRow)
            {
                keyFoundRow = -1;
                for (int currentFileTranslationRow = 0; currentFileTranslationRow < fileTranslationsRows; ++currentFileTranslationRow)
                {
                    if (actualTranslations[currentActualTranslationRow, 0] == fileTranslations[currentFileTranslationRow][0])
                    {
                        keyFoundRow = currentFileTranslationRow;
                        break;
                    }
                }

                if (keyFoundRow >= 0)
                {

                    for (int keyFoundColumn = 0; keyFoundColumn < Math.Max(actualTranslationsColumns, fileTranslationsColumns); ++keyFoundColumn)
                    {
                        try
                        {
                            newTranslations[currentActualTranslationRow, keyFoundColumn] = ReplaceSymbolWithNewLine(fileTranslations[keyFoundRow][keyFoundColumn]);
                        }
                        catch (Exception ex)
                        {
                            Log.Error("ImportAndExportTranslations", $"Key '{fileTranslations[keyFoundRow][0]}' > exception at column {keyFoundColumn}. {ex}");
                            return;
                        }
                    }

                    keyUpdated++;
                    if (keyFoundRow != 0)
                    {
                        Log.Info("ImportAndExportTranslations", $"Key '{fileTranslations[keyFoundRow][0]}' > successfully updated");
                    }
                }
                else
                {
                    Log.Info("ImportAndExportTranslations", $"Key '{actualTranslations[currentActualTranslationRow, 0]}' > not found, skipped");
                    for (int column = 0; column < actualTranslationsColumns; ++column)
                        newTranslations[currentActualTranslationRow, column] = actualTranslations[currentActualTranslationRow, column];

                    for (int column = actualTranslationsColumns; column < fileTranslationsColumns; ++column) // in case files has more columns than actual dictionary
                        newTranslations[currentActualTranslationRow, column] = "";
                }
            }

```

