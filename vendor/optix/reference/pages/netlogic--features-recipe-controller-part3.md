# RecipeController (NetLogic)

- Demo: `FeaturesDemo2` (FactoryTalk-Optix/FeaturesDemo2@main, MIT)
- Source: `ProjectFiles/NetSolution/RecipeController.cs`
- Archive sha256 `b77694d76a629ed0...`


- Class: `RecipeController : BaseNetLogic`
- Export methods: `ApplyFromDB`, `ApplyFromEditModel`, `Delete`, `Export`, `Import`, `LoadFromPLC`, `SaveToDB`, `SelectFromDB`
- Lifecycle overrides: `Start`, `Stop`
- Part 3 of 4: the class continues in the next page.

```csharp
        // Check that it is actually a store
        var store = storeNode as FTOptix.Store.Store;
        if (store == null)
            SetFeedback(2, $"{GetLocalizedTextString("RecipesEditorStore")} {schema.Store} {GetLocalizedTextString("RecipesEditorNotAStore")}");

        return store;
    }

    private IUANode GetEditModel(RecipeSchema schema)
    {
        var editModel = schema.Get("EditModel");
        if (editModel == null)
            SetFeedback(2, $"{GetLocalizedTextString("RecipesEditorEditModelOfSchema")} {schema.BrowseName} {GetLocalizedTextString("RecipesEditorNotFound")}");

        return editModel;
    }

    private bool RecipeExistsInStore(FTOptix.Store.Store store, RecipeSchema schema, string recipeName)
    {
        // Perform query on the store in order to check if the recipe already exists
        string tableName = !string.IsNullOrEmpty(schema.TableName) ? schema.TableName : schema.BrowseName;

        store.Query("SELECT * FROM \"" + tableName + "\" WHERE Name LIKE \'" + recipeName + "\'", out _, out object[,] resultSet);
        int rowCount = resultSet != null ? resultSet.GetLength(0) : 0;
        return rowCount > 0;
    }

    private string GetLocalizedTextString(string textId)
    {
        var myLocalizedText = new LocalizedText(textId);
        return InformationModel.LookupTranslation(myLocalizedText).Text;
    }

    #region ImportExport

    private string GetCSVFilePath()
    {
        var csvPathVariable = LogicObject.GetVariable("CSVFile");
        if (csvPathVariable == null)
        {
            SetFeedback(2, "CSVFile variable not found");
            return "";
        }

        return new ResourceUri(csvPathVariable.Value).Uri;
    }

    private char GetSeparator()
    {
        var separatorVariable = LogicObject.GetVariable("CSVSeparator");
        string separatorString = separatorVariable.Value;

        return (separatorString.Length != 1) ? ',' : separatorString[0];
    }

    private bool GetWrapFields()
    {
        var wrapFieldsVariable = LogicObject.GetVariable("WrapFields");
        if (wrapFieldsVariable == null)
        {
            Log.Error("RecipeManager", "WrapFields variable not found");
            return false;
        }

        return wrapFieldsVariable.Value;
    }

    private Store GetStoreObject(RecipeSchema recipeSchema)
    {
        var storeNodeId = recipeSchema.Store;
        var storeObject = InformationModel.Get(storeNodeId);
        if (storeObject == null)
            return null;

        return storeObject as Store;
    }

    private string GetTableName(RecipeSchema recipeSchema)
    {
        string tableName = recipeSchema.TableName;

        if (string.IsNullOrEmpty(tableName))
            tableName = recipeSchema.BrowseName;

        return tableName;
    }

    private void DeleteAlreadyExistingRecipes(Store storeObject, string tableName, string inputFile, char separator, bool wrapFields)
    {
        var recipes = GetRecipes(storeObject, tableName);

        try
        {
            using var csvReader = new CSVFileReader(inputFile) { FieldDelimiter = separator, IgnoreMalformedLines = true, WrapFields = wrapFields };
            if (csvReader.EndOfFile())
                return;

            var header = csvReader.ReadLine();
            if (header == null || header.Count == 0)
            {
                SetFeedback(2, "Error deleting existing recipes. Recipe header does not contain any value or CSV file has an incorrect format");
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

                // Delete recipe if it already exists
                string recipeName = parameters[0];
                if (recipes.Contains(recipeName))
                    DeleteRecipeForImport(storeObject, tableName, recipeName);
            }
        }
        catch (Exception e)
        {
            SetFeedback(2, "Unable to read CSV file " + inputFile + ": " + e.Message);
        }
    }

    private void DeleteRecipeForImport(Store storeObject, string tableName, string recipeName)
    {

        string deleteQuery = "DELETE FROM \"" + tableName + "\" WHERE Name LIKE '" + recipeName + "'";

        storeObject.Query(deleteQuery, out _, out _);
    }

    private HashSet<string> GetRecipes(Store storeObject, string tableName)
    {
        var result = new HashSet<string>();

        // Retrieve all recipes from table
        storeObject.Query("SELECT Name FROM \"" + tableName + "\"", out _, out object[,] resultSet);

        if (resultSet == null || resultSet.Length == 0)
        {
            // No recipes
            return result;
        }

        int rowCount = resultSet.GetLength(0);
        int columnCount = resultSet.GetLength(1);

        if (columnCount == 0)
            return result;

        for (int r = 0; r < rowCount; ++r)
            _ = result.Add(resultSet[r, 0] as string);

        return result;
    }

    private IUAVariable GetVariableFromRecipeSchema(IUAObject recipeShemaRoot, string variableName)
    {
        var recipeVariable = recipeShemaRoot.GetVariable(variableName);
        if (recipeVariable == null)
        {
            int underscoreIndex = variableName.LastIndexOf("_");
            if (underscoreIndex > -1)
            {
                string arrayVariableName = variableName[..underscoreIndex];
                recipeVariable = recipeShemaRoot.GetVariable(arrayVariableName);
            }
        }

        return recipeVariable;
    }

    private bool IsVariableLinearArray(IUAVariable variable) => variable.ActualArrayDimensions.Length == 1;

    private void ImportArrayVariable(IUAVariable arrayVariable, int startIndex, object[,] values, List<string> parameterList)
    {
        uint arraySize = arrayVariable.ActualArrayDimensions[0];
        for (int k = 0; k < arraySize; ++k)
        {
            int currentArrayIndex = startIndex + k;
            try
            {
                values[0, currentArrayIndex] = ConvertVariableValueToObject(arrayVariable, parameterList[currentArrayIndex]);
            }
            catch (Exception e)
            {
                Log.Warning("RecipeImportExport", "Unable to import parameter '" + arrayVariable.BrowseName + e.Message);
            }
        }
    }

    private object ConvertVariableValueToObject(IUAVariable recipeParameterVariable, string parameterValue)
    {
        if (IsInteger(recipeParameterVariable))
            return Convert.ToInt64(parameterValue);
        else if (IsBool(recipeParameterVariable))
            return Convert.ToBoolean(Convert.ToInt32(parameterValue));
        else if (IsString(recipeParameterVariable))
            return parameterValue;
        else if (IsDuration(recipeParameterVariable))
            return Convert.ToDouble(parameterValue);
        else if (IsReal(recipeParameterVariable))
            return Convert.ToDouble(parameterValue, CultureInfo.InvariantCulture);
        else
            throw new Exception("Unable to convert recipe variable value, unsupported datatype");
    }

    private bool IsInteger(IUAVariable variable)
    {
        var dataTypeNode = variable.Context.GetDataType(variable.DataType);
        if (dataTypeNode == null)
            return false;

        return dataTypeNode.IsSubTypeOf(OpcUa.DataTypes.Integer) ||
            dataTypeNode.IsSubTypeOf(OpcUa.DataTypes.UInteger);
    }

    private bool IsReal(IUAVariable variable)
    {
        var dataTypeNode = variable.Context.GetDataType(variable.DataType);
        if (dataTypeNode == null)
            return false;

        return dataTypeNode.IsSubTypeOf(OpcUa.DataTypes.Float) ||
            dataTypeNode.IsSubTypeOf(OpcUa.DataTypes.Double);
    }

    private bool IsBool(IUAVariable variable) => variable.DataType == OpcUa.DataTypes.Boolean;

    private bool IsString(IUAVariable variable)
    {
        var dataTypeNode = variable.Context.GetDataType(variable.DataType);
        if (dataTypeNode == null)
            return false;

        return dataTypeNode.IsSubTypeOf(OpcUa.DataTypes.String);
    }

    private bool IsDuration(IUAVariable variable)
    {
        var dataTypeNode = variable.Context.GetDataType(variable.DataType);
        if (dataTypeNode == null)
            return false;

        return dataTypeNode.IsSubTypeOf(OpcUa.DataTypes.Duration);
    }
    #endregion

    #region CSVFileReader
    private class CSVFileReader : IDisposable
    {
        public char FieldDelimiter { get; set; } = ',';

        public char QuoteChar { get; set; } = '"';

        public bool WrapFields { get; set; } = false;

        public bool IgnoreMalformedLines { get; set; } = false;

```

