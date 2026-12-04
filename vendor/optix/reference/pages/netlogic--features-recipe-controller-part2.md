# RecipeController (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/RecipeController.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `RecipeController : BaseNetLogic`
- Export methods: `ApplyFromDB`, `ApplyFromEditModel`, `Delete`, `Export`, `Import`, `LoadFromPLC`, `SaveToDB`, `SelectFromDB`
- Lifecycle overrides: `Start`, `Stop`
- Part 2 of 4: the class continues in the next page.

```csharp
        if (header == null || resultSet == null || resultSet.Length == 0)
        {
            // No recipes or wrong result
            SetFeedback(2, $"No recipes found to export. Store {storeObject.BrowseName} has no recipes or an error occurred");
            return;
        }

        // Check column names
        foreach (string columnName in header)
        {
            if (columnName.Contains(separator.ToString()))
            {
                SetFeedback(2, "Unable to export recipes to CSV file: the name of parameter " +
                    columnName + " contains the CSV separator " + separator + ". Please specify a different CSV separator");
                return;
            }
        }

        int rowCount = resultSet.GetLength(0);
        int columnCount = resultSet.GetLength(1);

        try
        {
            using (var csvWriter = new CSVFileWriter(csvPath) { FieldDelimiter = separator, WrapFields = wrapFields })
            {
                // Write header
                csvWriter.WriteLine(header);

                // For each recipe write a line to the CSV file
                for (int r = 0; r < rowCount; ++r)
                {
                    string[] currentRow = new string[columnCount];

                    for (int c = 0; c < columnCount; ++c)
                    {
                        string recipeParameter = Convert.ToString(resultSet[r, c], CultureInfo.InvariantCulture);
                        currentRow[c] = string.IsNullOrEmpty(recipeParameter) ? "NULL" : recipeParameter;
                    }

                    csvWriter.WriteLine(currentRow);
                }
            }
            SetFeedback(1, "Recipes successfully exported to " + csvPath);
        }
        catch (Exception e)
        {
            SetFeedback(2, "Unable to write CSV file: " + e.Message);
        }
    }

    [ExportMethod]
    public void Import()
    {
        if (ImportTrigger != null)
            ImportTrigger.Value = 0;

        var schema = GetRecipeSchema();
        if (schema == null)
            return;

        string csvPath = GetCSVFilePath();

        if (string.IsNullOrEmpty(csvPath))
        {
            SetFeedback(2, "Unable to import recipes: please specify the input CSV file");
            return;
        }

        char separator = GetSeparator();
        if (separator == '.')
        {
            SetFeedback(2, "Unable to import recipes: CSV separator . is not supported");
            return;
        }

        bool wrapFields = GetWrapFields();

        if (!File.Exists(csvPath))
        {
            SetFeedback(2, "Unable to import recipes: CSV file " + csvPath + " not found");
            return;
        }

        var storeObject = GetStoreObject(schema);
        if (storeObject == null)
        {
            SetFeedback(2, "Unable to import recipes from CSV file: Store object not found");
            return;
        }

        string tableName = GetTableName(schema);
        var tableNode = storeObject.Tables.Get<Table>(tableName);
        if (tableNode == null)
        {
            SetFeedback(2, "Unable to import recipes from CSV file: table '" + tableName + "' not found in Store " + storeObject.BrowseName);
            return;
        }

        DeleteAlreadyExistingRecipes(storeObject, tableName, csvPath, separator, wrapFields);

        try
        {
            using var csvReader = new CSVFileReader(csvPath) { FieldDelimiter = separator, IgnoreMalformedLines = true, WrapFields = wrapFields };
            if (csvReader.EndOfFile())
            {
                SetFeedback(2, "The file " + csvPath + " is empty");
                return;
            }

            var header = csvReader.ReadLine();
            if (header == null || header.Count == 0)
            {
                SetFeedback(2, "Error importing recipes. Recipe header does not contain any value or CSV file has an incorrect format");
                return;
            }

            while (!csvReader.EndOfFile())
            {
                var parameters = csvReader.ReadLine();

                if (parameters.Count != header.Count)
                {
                    // invalid line
                    continue;
                }

                string recipeName = parameters[0];

                object[,] values = new object[1, header.Count];
                values[0, 0] = recipeName;

                for (int p = 1; p < header.Count; ++p)
                {
                    // Remove "/" from the beginning of column name
                    string parameterBrowsePath = header[p][1..];

                    if (parameters[p] == "NULL")
                    {
                        // NULL field
                        continue;
                    }

                    var recipeParameterVariable = GetVariableFromRecipeSchema(schema.Root, parameterBrowsePath);
                    if (recipeParameterVariable == null)
                    {
                        Log.Warning("RecipeManager", $"Could not find {parameterBrowsePath} in recipe {recipeName}");
                        continue;
                    }

                    if (IsVariableLinearArray(recipeParameterVariable))
                    {
                        uint arraySize = recipeParameterVariable.ArrayDimensions[0];
                        ImportArrayVariable(recipeParameterVariable, p, values, parameters);
                        p += (int)arraySize - 1;
                    }
                    else
                    {
                        try
                        {
                            values[0, p] = ConvertVariableValueToObject(recipeParameterVariable, parameters[p]);
                        }
                        catch (Exception e)
                        {
                            Log.Warning("RecipeManager", "Unable to import parameter '" + parameterBrowsePath +
                                            "' of recipe '" + recipeName +
                                            "': unsupported data type " + e.Message);
                        }
                    }
                }

                tableNode.Insert(header.ToArray(), values);
            }

            SetFeedback(1, "Recipes successfully imported to " + tableNode.BrowseName);
        }
        catch (Exception e)
        {
            SetFeedback(2, "Unable to read CSV file " + csvPath + ": " + e.Message);
        }
    }

    private void SetFeedback(byte result, string message)
    {
        // result = 0 --> Idle
        // result = 1 --> Ok
        // result = 2 --> Error
        if (result == 2)
            Log.Error("RecipeController", message);
        LogicObject.GetVariable("Result").SetValueNoPermissions(result);
        LogicObject.GetVariable("Message").SetValueNoPermissions(message);

        lock (lockObject)
        {
            task?.Dispose();
            task = new DelayedTask(() => { ResetFeedback(); }, 5000, LogicObject);
            task.Start();
        }
    }

    private void ResetFeedback()
    {
        LogicObject.GetVariable("Result").SetValueNoPermissions(0);
        LogicObject.GetVariable("Message").SetValueNoPermissions(string.Empty);
    }

    private RecipeSchema GetRecipeSchema()
    {
        if (Owner is not RecipeSchema schema)
        {
            var recipeSchemaPtr = LogicObject.GetVariable("RecipeSchema");
            if (recipeSchemaPtr == null)
                SetFeedback(2, GetLocalizedTextString("RecipesEditorRecipeSchemaNotFound"));

            var nodeId = (NodeId)recipeSchemaPtr.Value;
            if (nodeId == null)
                SetFeedback(2, GetLocalizedTextString("RecipesEditorRecipeSchemaNotSet"));

            var recipeSchema = InformationModel.Get(nodeId);
            if (recipeSchema == null)
                SetFeedback(2, GetLocalizedTextString("RecipesEditorRecipeNotFound"));

            // Check if it has correct type
            schema = recipeSchema as RecipeSchema;
            if (schema == null)
                SetFeedback(2, $"{recipeSchema.BrowseName} {GetLocalizedTextString("RecipesEditorNotARecipe")}");
        }

        return schema;
    }

    private string GetRecipeName()
    {
        var logicObjectVariable = LogicObject.GetVariable("RecipeName");
        return logicObjectVariable.Value;
    }

    private FTOptix.Store.Store GetRecipeStore(RecipeSchema schema)
    {
        // Check if the store is set
        if (schema.Store == NodeId.Empty)
            SetFeedback(2, $"{GetLocalizedTextString("RecipesEditorStoreOfSchema")} {schema.BrowseName} {GetLocalizedTextString("RecipesEditorNotSet")}");

        // Get store node
        var storeNode = InformationModel.GetObject(schema.Store);
        if (storeNode == null)
            SetFeedback(2, $"{GetLocalizedTextString("RecipesEditorStore")} {schema.Store} {GetLocalizedTextString("RecipesEditorNotFound")}");

```

